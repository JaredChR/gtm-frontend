import { formatDateKey } from "@/features/calendar/lib/calendar-dates";
import { formatDate, localDateTimeInputToUtc, parseUtcDateTime, toUtcIsoString } from "@/lib/date-time";

/** Hora por defecto cuando se indica el día pero no la hora de entrega. */
export const END_OF_DAY_TIME = "23:59";

/** Esa misma hora escrita con el reloj de 12 o 24 h del locale. */
export function endOfDayLabel(locale: string) {
  return formatDate(new Date(2000, 0, 1, 23, 59), locale, { hour: "2-digit", minute: "2-digit" });
}

/** Valor `YYYY-MM-DD` en hora local para el calendario. */
export function dateInputValue(date: Date) {
  return formatDateKey(date);
}

/**
 * Convierte fecha y hora locales al instante UTC que espera la
 * API. Sin fecha no hay vencimiento; sin hora, vence al final del día.
 */
export function buildDueDate(date: string, time: string): string | null {
  if (!date.trim()) return null;
  return localDateTimeInputToUtc(`${date}T${time.trim() || END_OF_DAY_TIME}`);
}

/** Mueve un vencimiento a otro día local conservando su hora. */
export function moveDueDateToDay(dueDate: string | undefined, day: Date): string {
  const original = parseUtcDateTime(dueDate);
  const target = new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    original ? original.getHours() : 23,
    original ? original.getMinutes() : 59,
  );
  return toUtcIsoString(target);
}
