import { parseUtcDateTime } from "@/lib/date-time";
import { wallNow } from "@/lib/time-zone";
import type { Reminder } from "@/types/reminder";

const SOUND_KEY = "gtm_reminder_sound";
const ALERTED_KEY = "gtm_reminders_alerted";
const MINUTE = 60_000;

export const soundEnabled = () => localStorage.getItem(SOUND_KEY) !== "off";
export const setSoundEnabled = (enabled: boolean) => localStorage.setItem(SOUND_KEY, enabled ? "on" : "off");

/**
 * Espera hasta la próxima consulta. El servidor marca los recordatorios al
 * vencer: se pregunta justo después del próximo y, mientras lo procesa, cada
 * pocos segundos; el resto del tiempo basta una vez por minuto.
 */
export function nextPollDelay(reminders: Reminder[] | undefined): number {
  const now = wallNow().getTime();
  const waits = (reminders ?? [])
    .filter((reminder) => reminder.status === "PENDIENTE")
    .map((reminder) => (parseUtcDateTime(reminder.remindAt)?.getTime() ?? Infinity) - now)
    .filter((wait) => wait > -3 * MINUTE);
  return Math.max(3_000, Math.min(MINUTE, ...waits.map((wait) => wait + 1_000)));
}

/** Avisos que ninguna pestaña ha anunciado todavía; los deja registrados. */
export function claimNewAlerts(unread: Reminder[]): Reminder[] {
  let stored: unknown = [];
  try {
    stored = JSON.parse(localStorage.getItem(ALERTED_KEY) ?? "[]");
  } catch {
    // Un valor dañado equivale a no haber anunciado nada.
  }
  const alerted = new Set(Array.isArray(stored) ? stored : []);
  const fresh = unread.filter((reminder) => !alerted.has(reminder.id));
  // Solo se conservan los que siguen sin leer, para que la lista no crezca.
  if (fresh.length || alerted.size !== unread.length) {
    localStorage.setItem(ALERTED_KEY, JSON.stringify(unread.map((reminder) => reminder.id)));
  }
  return fresh;
}

/** Dos notas suaves generadas en el navegador, sin descargar ningún archivo. */
export async function playChime() {
  try {
    const audio = new AudioContext();
    // Sin interacción previa el navegador bloquea el sonido: queda el aviso visible.
    if (audio.state === "suspended") {
      await Promise.race([audio.resume(), new Promise((resolve) => setTimeout(resolve, 300))]);
    }
    if (audio.state !== "running") return void audio.close();
    [659.25, 880].forEach((frequency, index) => {
      const start = audio.currentTime + index * 0.22;
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0, start);
      volume.gain.linearRampToValueAtTime(0.25, start + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.9);
      tone.connect(volume).connect(audio.destination);
      tone.start(start);
      tone.stop(start + 0.9);
      if (index === 1) tone.onended = () => void audio.close();
    });
  } catch {
    // Sin audio disponible, el aviso visible es suficiente.
  }
}

/** Notificación del sistema, solo si la persona ya la permitió. */
export function notifySystem(id: string, title: string, body: string, onOpen: () => void) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  try {
    const notification = new Notification(title, { body, tag: `gtm-${id}`, icon: "/icon.svg", silent: true });
    notification.onclick = () => {
      window.focus();
      notification.close();
      onOpen();
    };
  } catch {
    // Chrome en Android no admite este constructor.
  }
}
