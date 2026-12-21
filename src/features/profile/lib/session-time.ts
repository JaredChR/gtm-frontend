import { parseUtcDateTime } from "@/lib/date-time";
import type { SesionActivaApiDto } from "./profile-service";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Tiempo relativo legible («hace 3 horas», «dentro de 30 días») con
 * `Intl.RelativeTimeFormat`. Devuelve cadena vacía si la fecha no es válida.
 */
export function formatRelative(value: string, now: Date, locale: string): string {
  const date = parseUtcDateTime(value);
  if (!date) return "";
  const diff = date.getTime() - now.getTime();
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (abs < MINUTE) return rtf.format(0, "second");
  if (abs < HOUR) return rtf.format(Math.round(diff / MINUTE), "minute");
  if (abs < DAY) return rtf.format(Math.round(diff / HOUR), "hour");
  if (abs < 45 * DAY) return rtf.format(Math.round(diff / DAY), "day");
  return rtf.format(Math.round(diff / (30 * DAY)), "month");
}

/** Fecha y hora completas para el texto accesible y el atributo `title`. */
export function formatSessionDate(value: string, locale: string): string {
  const date = parseUtcDateTime(value);
  if (!date) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

/** Sesión actual primero; el resto, de la más reciente a la más antigua. */
export function sortSessions(sessions: SesionActivaApiDto[]): SesionActivaApiDto[] {
  const time = (value: string) => parseUtcDateTime(value)?.getTime() ?? 0;
  return [...sessions].sort((a, b) => {
    if (a.actual !== b.actual) return a.actual ? -1 : 1;
    return time(b.creadaEn) - time(a.creadaEn);
  });
}
