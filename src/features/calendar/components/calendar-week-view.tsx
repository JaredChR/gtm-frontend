"use client";

import Link from "next/link";
import { formatLocalTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { formatDateKey } from "../lib/calendar-dates";
import type { Task } from "@/types/task";

interface CalendarWeekViewProps {
  days: Date[];
  tasksByDate: Map<string, Task[]>;
}

export function CalendarWeekView({ days, tasksByDate }: CalendarWeekViewProps) {
  const { t, lang } = useLanguage();
  const locale = lang === "en" ? "en-US" : "es-CR";

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
      {days.map((day) => {
        const key = formatDateKey(day);
        const tasks = tasksByDate.get(key) ?? [];
        const label = new Intl.DateTimeFormat(locale, {
          weekday: "short",
          day: "numeric",
          month: "short",
        }).format(day);
        return (
          <section
            key={key}
            aria-label={label}
            className="rounded-md border border-[var(--border)] p-3"
          >
            <h3 className="mb-2 text-sm font-semibold capitalize text-[var(--text-primary)]">
              {label}
            </h3>
            {tasks.length ? (
              <ul className="space-y-2">
                {tasks.map((task) => (
                  <li key={task.id} className="text-xs">
                    <Link
                      href={`/tareas/${task.id}`}
                      className="block min-h-8 rounded border border-[var(--border)] px-2 py-1 text-[var(--text-primary)] underline-offset-2 hover:underline"
                    >
                      <span className="block font-medium">{task.title}</span>
                      <span className="block text-[var(--text-secondary)]">
                        {formatLocalTime(task.dueDate, locale)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                {t("calendarNoTasksDay")}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
