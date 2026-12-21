import { parseUtcDateTime } from "@/lib/date-time";
import type { Task } from "@/types/task";
import {
  addDays,
  addMonths,
  formatDateKey,
  monthGrid,
  parseDateKey,
  startOfMonth,
  startOfWeek,
  weekDays,
} from "./calendar-dates";

export type CalendarMode = "month" | "week";

/**
 * Estado de navegación del calendario. `anchor` es el inicio del periodo
 * visible (día 1 del mes o lunes de la semana) y `selected` el día elegido;
 * ambos son claves locales `YYYY-MM-DD`.
 */
export interface CalendarState {
  mode: CalendarMode;
  anchor: string;
  selected: string;
}

function anchorFor(mode: CalendarMode, day: Date): string {
  return formatDateKey(mode === "month" ? startOfMonth(day) : startOfWeek(day));
}

export function createCalendarState(today: Date, mode: CalendarMode = "month"): CalendarState {
  return { mode, anchor: anchorFor(mode, today), selected: formatDateKey(today) };
}

/** Días que se dibujan: cuadrícula de 6 semanas o la semana de lunes a domingo. */
export function visibleDays(state: CalendarState): Date[] {
  const anchor = parseDateKey(state.anchor);
  return state.mode === "month" ? monthGrid(anchor) : weekDays(anchor);
}

/** Selecciona un día; solo cambia de periodo si el día no está a la vista. */
export function selectDay(state: CalendarState, key: string): CalendarState {
  const visible = visibleDays(state).some((day) => formatDateKey(day) === key);
  return {
    ...state,
    selected: key,
    anchor: visible ? state.anchor : anchorFor(state.mode, parseDateKey(key)),
  };
}

/**
 * Periodo anterior o siguiente. En «Mes» se elige el día 1 (u hoy, si el mes
 * es el actual); en «Semana» se conserva el día de la semana elegido.
 */
export function shiftPeriod(state: CalendarState, direction: -1 | 1, today: Date): CalendarState {
  if (state.mode === "week") {
    const selected = addDays(parseDateKey(state.selected), direction * 7);
    return { ...state, anchor: anchorFor("week", selected), selected: formatDateKey(selected) };
  }
  const anchor = addMonths(parseDateKey(state.anchor), direction);
  const isCurrentMonth =
    anchor.getFullYear() === today.getFullYear() && anchor.getMonth() === today.getMonth();
  return {
    ...state,
    anchor: formatDateKey(anchor),
    selected: formatDateKey(isCurrentMonth ? today : anchor),
  };
}

export function switchMode(state: CalendarState, mode: CalendarMode): CalendarState {
  return { ...state, mode, anchor: anchorFor(mode, parseDateKey(state.selected)) };
}

export function goToToday(state: CalendarState, today: Date): CalendarState {
  return createCalendarState(today, state.mode);
}

/** Mismo día en otro mes; si no existe (31 → febrero), el último del mes. */
function addMonthsClamped(day: Date, amount: number): Date {
  const first = addMonths(day, amount);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(day.getDate(), lastDay));
}

/**
 * Día destino para una tecla en la cuadrícula mensual (patrón de selector de
 * fecha de WAI-ARIA): flechas, Inicio/Fin de semana y Re Pág/Av Pág de mes.
 */
export function keyboardTarget(selected: string, key: string): string | null {
  const day = parseDateKey(selected);
  const moves: Record<string, () => Date> = {
    ArrowLeft: () => addDays(day, -1),
    ArrowRight: () => addDays(day, 1),
    ArrowUp: () => addDays(day, -7),
    ArrowDown: () => addDays(day, 7),
    Home: () => startOfWeek(day),
    End: () => addDays(startOfWeek(day), 6),
    PageUp: () => addMonthsClamped(day, -1),
    PageDown: () => addMonthsClamped(day, 1),
  };
  const move = moves[key];
  return move ? formatDateKey(move()) : null;
}

const dueTime = (task: Task) =>
  parseUtcDateTime(task.dueDate)?.getTime() ?? Number.POSITIVE_INFINITY;

/**
 * Tareas por día local de vencimiento, ordenadas por hora. Las canceladas se
 * omiten, igual que en «Hoy».
 */
export function indexTasksByDay(tasks: Task[]): Map<string, Task[]> {
  const index = new Map<string, Task[]>();
  for (const task of [...tasks].sort((a, b) => dueTime(a) - dueTime(b))) {
    if (task.status === "CANCELADA") continue;
    const due = parseUtcDateTime(task.dueDate);
    if (!due) continue;
    const key = formatDateKey(due);
    index.set(key, [...(index.get(key) ?? []), task]);
  }
  return index;
}

/** Mayúscula inicial según el idioma («diciembre de 2026» → «Diciembre de 2026»). */
export function capitalizeFirst(text: string, locale: string): string {
  return text ? text.charAt(0).toLocaleUpperCase(locale) + text.slice(1) : text;
}

/** Título del periodo visible: mes y año, o el rango de la semana. */
export function periodTitle(state: CalendarState, locale: string): string {
  const anchor = parseDateKey(state.anchor);
  if (state.mode === "month") {
    return capitalizeFirst(
      new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(anchor),
      locale,
    );
  }
  const format = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" });
  return capitalizeFirst(format.formatRange(anchor, addDays(anchor, 6)), locale);
}
