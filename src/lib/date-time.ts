/**
 * Utilidades de la política temporal global (GTM-DB-004):
 * la API transporta instantes UTC ISO-8601 con Z; los inputs y la presentación
 * usan la zona local del navegador del usuario.
 */

const HAS_ZONE = /[zZ]|[+-]\d{2}:?\d{2}$/;

export function parseUtcDateTime(value?: string | null): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const normalized = HAS_ZONE.test(trimmed) ? trimmed : `${trimmed}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toUtcIsoString(date: Date): string {
  return `${date.toISOString().slice(0, 19)}Z`;
}

export function localDateTimeInputToUtc(value: string): string | null {
  if (!value.trim()) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return toUtcIsoString(date);
}

export function utcToLocalDateTimeInput(value?: string | null): string {
  const date = parseUtcDateTime(value);
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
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
  return new Intl.DateTimeFormat(locale, options).format(date);
}

export function formatLocalTime(value: string | null | undefined, locale: string): string {
  return formatLocalDateTime(value, locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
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
