"use client";

import Link from "next/link";
import { useLanguage } from "@/providers/language-provider";
import { formatDateKey } from "../lib/calendar-dates";
import type { Task } from "@/types/task";

interface CalendarMonthViewProps {
  days: Date[];
  tasksByDate: Map<string, Task[]>;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
}

export function CalendarMonthView({
  days,
  tasksByDate,
  selectedDate,
  onSelectDate,
}: CalendarMonthViewProps) {
  const { t, lang } = useLanguage();
  const locale = lang === "en" ? "en-US" : "es-CR";

  const weekdayLabels = Array.from({ length: 7 }, (_, index) => {
    // 2024-01-01 fue lunes; se usa como referencia estable para nombres de día.
    const reference = new Date(2024, 0, 1 + index);
    return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(reference);
  });

  const weeks: Date[][] = [];
  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">{t("calendarHeading")}</caption>
        <thead>
          <tr>
            {weekdayLabels.map((label) => (
              <th
                key={label}
                scope="col"
                className="border border-[var(--border)] px-1 py-2 text-center text-[11px] font-semibold uppercase text-[var(--text-secondary)] sm:text-xs"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={formatDateKey(week[0])}>
              {week.map((day) => {
                const key = formatDateKey(day);
                const tasks = tasksByDate.get(key) ?? [];
                const selected = key === selectedDate;
                const dayNumber = day.getDate();
                return (
                  <td
                    key={key}
                    className={`h-24 align-top border border-[var(--border)] p-1 ${
                      selected ? "bg-[var(--muted-soft)]" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDate(key)}
                      aria-pressed={selected}
                      aria-label={`${dayNumber}, ${t("calendarSelectDay")}: ${key}, ${tasks.length} ${t("calendarTasksLabel").toLowerCase()}`}
                      className={`flex min-h-8 w-full items-center justify-between rounded px-1 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        selected
                          ? "bg-[var(--accent)] text-white"
                          : "text-[var(--text-primary)] hover:bg-[var(--muted-soft)]"
                      }`}
                    >
                      <span>{dayNumber}</span>
                      {tasks.length ? (
                        <span
                          className={`rounded-full px-1 text-[10px] ${
                            selected ? "bg-white/20" : "bg-[var(--muted-soft)]"
                          }`}
                          aria-hidden
                        >
                          {tasks.length}
                        </span>
                      ) : null}
                    </button>
                    <div className="mt-1 space-y-1">
                      {tasks.slice(0, 2).map((task) => (
                        <Link
                          key={task.id}
                          href={`/tareas/${task.id}`}
                          className="hidden truncate rounded bg-[var(--card)] px-1 py-0.5 text-[11px] text-[var(--text-primary)] underline-offset-2 hover:underline sm:block"
                          title={task.title}
                        >
                          {task.title}
                        </Link>
                      ))}
                      {tasks.length > 2 ? (
                        <span className="hidden text-[10px] text-[var(--text-secondary)] sm:block">
                          +{tasks.length - 2}
                        </span>
                      ) : null}
                      {tasks.length > 0 ? (
                        <span
                          aria-hidden
                          className="mx-auto block h-1.5 w-1.5 rounded-full bg-[var(--accent)] sm:hidden"
                        />
                      ) : null}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
