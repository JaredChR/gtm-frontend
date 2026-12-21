import {
  addDays,
  formatDateKey,
  monthGrid,
  toApiDateTime,
} from "@/features/calendar/lib/calendar-dates";
import { parseUtcDateTime } from "@/lib/date-time";
import type { Task } from "@/types/task";

const UPCOMING_DAYS = 7;

const dueTime = (task: Task) => parseUtcDateTime(task.dueDate)?.getTime() ?? Number.POSITIVE_INFINITY;
const byDue = (a: Task, b: Task) => dueTime(a) - dueTime(b);

export interface UpcomingDay {
  key: string;
  date: Date;
  tasks: Task[];
}

export interface TodayModel {
  pending: Task[];
  completed: Task[];
  /** Tareas de hoy no canceladas (pendientes + completadas). */
  total: number;
  /** Posición del marcador «ahora» dentro de `pending`. */
  nowIndex: number;
  upcoming: UpcomingDay[];
  pendingByDay: Map<string, number>;
}

/**
 * Deriva la vista «Hoy» de una única consulta de rango. El rango cubre la
 * cuadrícula mensual y la semana siguiente, así una sola petición alimenta la
 * agenda, los próximos días y el mini calendario.
 */
export function buildTodayModel(tasks: Task[], now: Date): TodayModel {
  const todayKey = formatDateKey(now);
  const upcomingKeys = new Set(
    Array.from({ length: UPCOMING_DAYS }, (_, i) => formatDateKey(addDays(now, i + 1))),
  );
  const pending: Task[] = [];
  const completed: Task[] = [];
  const upcomingMap = new Map<string, Task[]>();
  const pendingByDay = new Map<string, number>();

  for (const task of tasks) {
    const due = parseUtcDateTime(task.dueDate);
    if (!due || task.status === "CANCELADA") continue;
    const key = formatDateKey(due);
    if (task.status === "PENDIENTE") {
      pendingByDay.set(key, (pendingByDay.get(key) ?? 0) + 1);
    }
    if (key === todayKey) {
      (task.status === "COMPLETADA" ? completed : pending).push(task);
    } else if (upcomingKeys.has(key) && task.status === "PENDIENTE") {
      upcomingMap.set(key, [...(upcomingMap.get(key) ?? []), task]);
    }
  }

  pending.sort(byDue);
  completed.sort(byDue);
  const firstFuture = pending.findIndex((task) => dueTime(task) > now.getTime());

  const upcoming = [...upcomingMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, dayTasks]) => {
      const [year, month, day] = key.split("-").map(Number);
      return { key, date: new Date(year, month - 1, day), tasks: dayTasks.sort(byDue) };
    });

  return {
    pending,
    completed,
    total: pending.length + completed.length,
    nowIndex: firstFuture === -1 ? pending.length : firstFuture,
    upcoming,
    pendingByDay,
  };
}

/** Saludo según la franja horaria local: mañana 5–11, tarde 12–18, noche resto. */
export function greetingKey(now: Date) {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return "todayGreetingMorning";
  if (hour >= 12 && hour < 19) return "todayGreetingAfternoon";
  return "todayGreetingEvening";
}

/** Rango de consulta: cuadrícula del mes actual ∪ próximos 7 días. */
export function todayRange(now: Date) {
  const gridDays = monthGrid(now);
  const gridEnd = gridDays[gridDays.length - 1];
  const weekEnd = addDays(now, UPCOMING_DAYS);
  const end = weekEnd > gridEnd ? weekEnd : gridEnd;
  return {
    gridDays,
    desde: toApiDateTime(gridDays[0]),
    hasta: toApiDateTime(end, true),
  };
}
