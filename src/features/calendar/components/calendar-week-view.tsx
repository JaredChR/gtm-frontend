"use client";

import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/feedback";
import type { Task } from "@/types/task";
import { formatDateKey } from "../lib/calendar-dates";
import { capitalizeFirst } from "../lib/calendar-model";
import { longDayLabel } from "../lib/day-format";
import { DayTaskList } from "./day-agenda";

interface CalendarWeekViewProps {
  days: Date[];
  todayKey: string;
  currentYear: number;
  tasksByDay: Map<string, Task[]>;
  busyIds?: ReadonlySet<string>;
  busy?: boolean;
  onToggle: (task: Task) => void;
  onAdd: (key: string) => void;
}

/**
 * Semana como agenda: una fila por día (lunes a domingo) separada por reglas.
 * En escritorio el día ocupa una columna fija a la izquierda de sus tareas.
 */
export function CalendarWeekView({
  days,
  todayKey,
  currentYear,
  tasksByDay,
  busyIds,
  busy,
  onToggle,
  onAdd,
}: CalendarWeekViewProps) {
  const { t, tf, locale } = useLanguage();
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long" });

  return (
    <div aria-busy={busy || undefined} className="divide-y divide-rule border-y border-rule">
      {days.map((day) => {
        const key = formatDateKey(day);
        const tasks = tasksByDay.get(key) ?? [];
        const isToday = key === todayKey;
        const headingId = `cal-semana-${key}`;
        const fullLabel = capitalizeFirst(longDayLabel(day, locale, currentYear), locale);
        return (
          <section
            key={key}
            aria-labelledby={headingId}
            onDoubleClick={(event) => {
              if (!(event.target as HTMLElement).closest("a,button,input,label")) onAdd(key);
            }}
            className="grid grid-cols-[8.5rem_minmax(0,1fr)_auto] items-start gap-x-3 py-2 md:grid-cols-[10rem_minmax(0,1fr)_auto] md:gap-x-6"
          >
            <h3 id={headingId} className="flex min-h-11 items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base tabular-nums",
                  isToday ? "agenda-today" : "font-medium text-foreground",
                )}
              >
                {day.getDate()}
              </span>
              <span aria-hidden className="min-w-0 leading-tight">
                <span className="block text-sm font-semibold first-letter:uppercase">{weekday.format(day)}</span>
                {isToday ? (
                  <span className="block text-xs font-medium text-accent-strong">{t("calViewTodayTag")}</span>
                ) : null}
              </span>
              <span className="sr-only">
                {fullLabel}
                {isToday ? `, ${t("calViewDayIsToday")}` : ""}
              </span>
            </h3>

            <div className="col-start-3 row-start-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onAdd(key)}
                aria-label={tf("calViewAddTaskOn", { date: longDayLabel(day, locale, currentYear) })}
                className="text-muted hover:text-foreground"
              >
                <Plus className="h-5 w-5" aria-hidden />
              </Button>
            </div>

            {tasks.length ? (
              // Móvil: las tareas bajan a su propia fila; desde md, columna central.
              <div className="col-span-3 row-start-2 min-w-0 md:col-span-1 md:col-start-2 md:row-start-1">
                <DayTaskList tasks={tasks} busyIds={busyIds} onToggle={onToggle} />
              </div>
            ) : busy ? (
              // Cargando la semana: aún no se sabe si el día está vacío.
              <div aria-hidden className="col-start-2 row-start-1 flex min-h-11 items-center">
                <Skeleton className="h-4 w-2/3 max-w-48" />
              </div>
            ) : (
              <p className="col-start-2 row-start-1 flex min-h-11 items-center text-sm text-subtle">
                {t("calViewWeekEmptyDay")}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function CalendarWeekSkeleton() {
  return (
    <div aria-hidden className="divide-y divide-rule border-y border-rule">
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 py-4">
          <Skeleton className="h-9 w-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
