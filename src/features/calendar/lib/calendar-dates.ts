import { localDayBoundsUtc, parseUtcDateTime } from "@/lib/date-time";

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export function startOfWeek(date: Date): Date {
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(new Date(date.getFullYear(), date.getMonth(), date.getDate()), diff);
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function addWeeks(date: Date, amount: number): Date {
  return addDays(date, amount * 7);
}

export function monthGrid(date: Date): Date[] {
  const start = startOfWeek(startOfMonth(date));
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function weekDays(date: Date): Date[] {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function toApiDateTime(date: Date | string, endOfDay = false): string {
  return localDayBoundsUtc(date, endOfDay);
}

export function groupTasksByDate<T extends { dueDate?: string }>(
  tasks: T[],
): Map<string, T[]> {
  const grouped = new Map<string, T[]>();
  for (const task of tasks) {
    if (!task.dueDate) continue;
    const due = parseUtcDateTime(task.dueDate);
    if (!due) continue;
    const key = formatDateKey(due);
    const current = grouped.get(key) ?? [];
    current.push(task);
    grouped.set(key, current);
  }
  return grouped;
}
