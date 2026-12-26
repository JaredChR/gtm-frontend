/**
 * Utilidades de la política temporal global (GTM-DB-004):
 * la API transporta instantes UTC ISO-8601 con Z; los inputs y la presentación
 * usan la zona del perfil (ver `time-zone.ts`), o la del navegador sin sesión.
 * «Local» en estas funciones se refiere siempre a esa zona.
 */

import { fromWallDate, instantToWallInput, toWallDate, wallInputToInstant } from "./time-zone";

const HAS_ZONE = /[zZ]|[+-]\d{2}:?\d{2}$/;

function parseInstant(value?: string | null): Date | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const date = new Date(HAS_ZONE.test(trimmed) ? trimmed : `${trimmed}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function parseUtcDateTime(value?: string | null): Date | null {
  const instant = parseInstant(value);
  return instant && toWallDate(instant);
}

export function toUtcIsoString(date: Date): string {
  return `${fromWallDate(date).toISOString().slice(0, 19)}Z`;
}

export function localDateTimeInputToUtc(value: string): string | null {
  if (!value.trim()) return null;
  const instant = wallInputToInstant(value);
  if (Number.isNaN(instant.getTime())) return null;
  return `${instant.toISOString().slice(0, 19)}Z`;
}

export function utcToLocalDateTimeInput(value?: string | null): string {
  const instant = parseInstant(value);
  return instant ? instantToWallInput(instant) : "";
}

/** `true` si el cambio de horario se salta esa hora (`YYYY-MM-DDTHH:mm`) y el reloj nunca la marca. */
export function isSkippedLocalTime(value: string): boolean {
  const utc = localDateTimeInputToUtc(value);
  return utc !== null && utcToLocalDateTimeInput(utc) !== value;
}

/**
 * `Intl.DateTimeFormat` con el periodo escrito «AM»/«PM», igual que en el
 * selector de hora, y pegado a la hora para que nunca se parta en dos líneas.
 */
export function formatDate(date: Date, locale: string, options: Intl.DateTimeFormatOptions): string {
  const parts = new Intl.DateTimeFormat(locale, options).formatToParts(date);
  return parts
    .map(({ type, value }, index) => {
      if (type === "dayPeriod") return /^a/i.test(value) ? "AM" : "PM";
      return parts[index + 1]?.type === "dayPeriod" ? "\u00a0" : value;
    })
    .join("");
}

export function formatLocalDateTime(
  value: string | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
  },
): string {
  const date = parseUtcDateTime(value);
  if (!date) return "";
  return formatDate(date, locale, options);
}

export function formatLocalTime(value: string | null | undefined, locale: string): string {
  return formatLocalDateTime(value, locale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatLocalDate(value: string | null | undefined, locale: string): string {
  return formatLocalDateTime(value, locale, { dateStyle: "medium" });
}

/**
 * Convierte los límites de un día local (clave YYYY-MM-DD o Date) al instante
 * UTC que debe enviarse en desde/hasta al backend.
 */
export function localDayBoundsUtc(dateOrKey: Date | string, endOfDay = false): string {
  let base: Date;
  if (typeof dateOrKey === "string") {
    const [year, month, day] = dateOrKey.slice(0, 10).split("-").map(Number);
    base = new Date(year, month - 1, day);
  } else {
    base = dateOrKey;
  }
  const boundary = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate(),
    endOfDay ? 23 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 59 : 0,
    0,
  );
  return toUtcIsoString(boundary);
}
