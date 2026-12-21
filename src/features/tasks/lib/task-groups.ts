import { addDays } from "@/features/calendar/lib/calendar-dates";
import { parseUtcDateTime } from "@/lib/date-time";
import type { Task } from "@/types/task";

export type TaskGroupKey = "overdue" | "today" | "tomorrow" | "week" | "later" | "nodate" | "done";

export interface TaskGroup {
  key: TaskGroupKey;
  tasks: Task[];
}

const ORDER: TaskGroupKey[] = ["overdue", "today", "tomorrow", "week", "later", "nodate", "done"];

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dueTime(task: Task) {
  return parseUtcDateTime(task.dueDate)?.getTime() ?? null;
}

function createdTime(task: Task) {
  return task.createdAt ? Date.parse(task.createdAt) || 0 : 0;
}

/**
 * Agrupa el listado como una agenda: lo vencido primero, después cada tramo
 * de días en hora local, lo que no tiene fecha y, al final, lo terminado.
 * «Esta semana» cubre hasta seis días después de hoy.
 */
export function groupTasksByDue(tasks: Task[], now: Date): TaskGroup[] {
  const today = startOfLocalDay(now).getTime();
  const tomorrow = addDays(startOfLocalDay(now), 1).getTime();
  const dayAfter = addDays(startOfLocalDay(now), 2).getTime();
  const weekEnd = addDays(startOfLocalDay(now), 7).getTime();

  const buckets = new Map<TaskGroupKey, Task[]>(ORDER.map((key) => [key, []]));
  for (const task of tasks) {
    const due = dueTime(task);
    let key: TaskGroupKey;
    if (task.status !== "PENDIENTE") key = "done";
    else if (due === null) key = "nodate";
    else if (due < today) key = "overdue";
    else if (due < tomorrow) key = "today";
    else if (due < dayAfter) key = "tomorrow";
    else if (due < weekEnd) key = "week";
    else key = "later";
    buckets.get(key)!.push(task);
  }

  const byDueAsc = (a: Task, b: Task) => (dueTime(a) ?? 0) - (dueTime(b) ?? 0);
  return ORDER.map((key) => {
    const items = buckets.get(key)!;
    if (key === "nodate") items.sort((a, b) => createdTime(b) - createdTime(a));
    else if (key === "done") items.sort((a, b) => (dueTime(b) ?? 0) - (dueTime(a) ?? 0));
    else items.sort(byDueAsc);
    return { key, tasks: items };
  }).filter((group) => group.tasks.length > 0);
}
