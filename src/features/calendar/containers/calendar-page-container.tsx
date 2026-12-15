"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { formatLocalDateTime, formatLocalTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { CalendarMonthView } from "../components/calendar-month-view";
import { CalendarWeekView } from "../components/calendar-week-view";
import {
  addMonths,
  addWeeks,
  formatDateKey,
  groupTasksByDate,
  monthGrid,
  startOfMonth,
  startOfWeek,
  toApiDateTime,
  weekDays,
} from "../lib/calendar-dates";
import { calendarService } from "../lib/calendar-service";

type CalendarView = "month" | "week";

export function CalendarPageContainer() {
  const { t, lang } = useLanguage();
  const locale = lang === "en" ? "en-US" : "es-CR";
  const today = new Date();
  const [view, setView] = useState<CalendarView>("month");
  const [cursor, setCursor] = useState<Date>(startOfMonth(today));
  const [selectedDate, setSelectedDate] = useState(formatDateKey(today));

  const days = view === "month" ? monthGrid(cursor) : weekDays(cursor);
  const desde = toApiDateTime(days[0]);
  const hasta = toApiDateTime(days[days.length - 1], true);

  const calendarioQuery = useQuery({
    queryKey: ["calendario", desde, hasta],
    queryFn: () => calendarService.listRange(desde, hasta),
  });

  const tasks = calendarioQuery.data ?? [];
  const tasksByDate = groupTasksByDate(tasks);
  const selectedDayTasks = tasksByDate.get(selectedDate) ?? [];

  const periodLabel =
    view === "month"
      ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(cursor)
      : `${new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(days[0])} – ${new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(days[6])}`;

  const selectedLabel = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${selectedDate}T00:00:00`));

  const move = (direction: -1 | 1) => {
    if (view === "month") {
      const next = addMonths(cursor, direction);
      setCursor(next);
      setSelectedDate(formatDateKey(next));
    } else {
      const next = addWeeks(startOfWeek(cursor), direction);
      setCursor(next);
      setSelectedDate(formatDateKey(next));
    }
  };

  const goToday = () => {
    const now = new Date();
    setCursor(view === "week" ? startOfWeek(now) : startOfMonth(now));
    setSelectedDate(formatDateKey(now));
  };

  const changeView = (nextView: CalendarView) => {
    setView(nextView);
    if (nextView === "week") {
      setCursor(startOfWeek(new Date(`${selectedDate}T00:00:00`)));
    } else {
      setCursor(startOfMonth(new Date(`${selectedDate}T00:00:00`)));
    }
  };

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          {t("calendarEyebrow")}
        </p>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">
          {t("calendarHeading")}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("calendarSubheading")}
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => move(-1)}
              >
                {t("calendarPrevious")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => move(1)}
              >
                {t("calendarNext")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="min-h-11"
                onClick={goToday}
              >
                {t("calendarToday")}
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant={view === "month" ? "primary" : "outline"}
                className="min-h-11"
                aria-pressed={view === "month"}
                onClick={() => changeView("month")}
              >
                {t("calendarViewMonth")}
              </Button>
              <Button
                type="button"
                variant={view === "week" ? "primary" : "outline"}
                className="min-h-11"
                aria-pressed={view === "week"}
                onClick={() => changeView("week")}
              >
                {t("calendarViewWeek")}
              </Button>
            </div>
          </div>

          <h2 className="text-lg font-semibold capitalize text-[var(--text-primary)]">
            {periodLabel}
          </h2>

          {calendarioQuery.isPending ? (
            <p className="py-6 text-sm text-[var(--text-secondary)]">
              {t("calendarLoading")}
            </p>
          ) : calendarioQuery.isError ? (
            <div className="space-y-3 py-6">
              <p role="alert" className="text-sm font-medium text-[var(--danger)]">
                {t("calendarError")}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => calendarioQuery.refetch()}
              >
                {t("calendarRetry")}
              </Button>
            </div>
          ) : (
            <>
              {!tasks.length ? (
                <p className="text-sm text-[var(--text-secondary)]">
                  {t("calendarEmpty")}
                </p>
              ) : null}
              {view === "month" ? (
                <CalendarMonthView
                  days={days}
                  tasksByDate={tasksByDate}
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                />
              ) : (
                <CalendarWeekView days={days} tasksByDate={tasksByDate} />
              )}
            </>
          )}
        </CardContent>
      </Card>

      {view === "month" && !calendarioQuery.isPending && !calendarioQuery.isError ? (
        <Card>
          <CardContent className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {t("calendarDayAgendaTitle")}
            </h2>
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
              {selectedLabel}
            </p>
            {selectedDayTasks.length ? (
              <ul className="space-y-2">
                {selectedDayTasks.map((task) => (
                  <li key={task.id}>
                    <Link
                      href={`/tareas/${task.id}`}
                      className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--muted-soft)]"
                    >
                      <span className="font-medium">{task.title}</span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {formatLocalTime(task.dueDate, locale)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--text-secondary)]">
                {t("calendarNoTasksDay")}
              </p>
            )}
            {tasks.length ? (
              <div className="space-y-2 border-t border-[var(--border)] pt-3">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {t("calendarAgendaTitle")}
                </h3>
                <ul className="space-y-2">
                  {tasks.map((task) => (
                    <li key={`agenda-${task.id}`}>
                      <Link
                        href={`/tareas/${task.id}`}
                        className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--muted-soft)]"
                      >
                        <span className="font-medium">{task.title}</span>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {formatLocalDateTime(task.dueDate, locale, {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </section>
  );
}
