"use client";

import { useSyncExternalStore } from "react";

const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  // Se alinea con el cambio de minuto para que los relojes no vayan con retraso.
  let timer = 0;
  const schedule = () => {
    timer = window.setTimeout(() => {
      onChange();
      schedule();
    }, MINUTE - (Date.now() % MINUTE));
  };
  schedule();
  window.addEventListener("focus", onChange);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("focus", onChange);
  };
}

// Redondeado al minuto para que la instantánea sea estable entre renders.
const getSnapshot = () => Math.floor(Date.now() / MINUTE) * MINUTE;
const getServerSnapshot = () => null;

/**
 * Hora actual del navegador, actualizada cada minuto. Devuelve `null` durante
 * el render de servidor e hidratación porque la zona horaria del servidor
 * puede diferir de la del usuario.
 */
export function useNow(): Date | null {
  const timestamp = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return timestamp === null ? null : new Date(timestamp);
}
