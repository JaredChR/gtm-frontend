"use client";

import Link from "next/link";
import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import { Skeleton } from "@/shared/ui/feedback";
import type { Task } from "@/types/task";
import { formatDateKey, parseDateKey } from "../lib/calendar-dates";
import { capitalizeFirst, keyboardTarget } from "../lib/calendar-model";
import { countLabel, longDayLabel } from "../lib/day-format";

const CHIPS_PER_DAY = 2;
const DOTS_PER_DAY = 3;

interface CalendarMonthViewProps {
  days: Date[];
  /** Clave del día 1 del mes mostrado. */
  anchor: string;
  todayKey: string;
  selectedKey: string;
  tasksByDay: Map<string, Task[]>;
  /** Id del título del periodo, que da nombre a la cuadrícula. */
  labelledBy: string;
  busy?: boolean;
  onSelect: (key: string) => void;
  onAdd: (key: string) => void;
}

/** Color de la primera materia; neutro si la tarea no tiene materia. */
function SubjectDot({ task, className }: { task: Task; className?: string }) {
  const color = task.labels?.[0]?.color;
  const done = task.status === "COMPLETADA";
  return (
    <span
      aria-hidden
      className={cn(
        "shrink-0 rounded-full ring-1 ring-inset",
        color ? "ring-black/10" : "bg-border-strong ring-transparent",
        done && "opacity-50",
        className,
      )}
      style={color ? { backgroundColor: color } : undefined}
    />
  );
}

/**
 * Cuadrícula mensual con el patrón «grid» de WAI-ARIA (como el selector de
 * fecha): cada día es una celda enfocable con `aria-selected`, un único punto
 * de tabulación (roving tabindex) y flechas, Inicio/Fin y Re Pág/Av Pág para
 * moverse. Al ser un widget compuesto, los lectores de pantalla pasan a modo
 * foco y las flechas llegan a la cuadrícula. Desde md, cada día muestra hasta
 * dos tareas como enlaces (fuera del orden de tabulación: las mismas tareas
 * están en la agenda del día); en móvil, puntos por tarea.
 */
export function CalendarMonthView({
  days,
  anchor,
  todayKey,
  selectedKey,
  tasksByDay,
  labelledBy,
  busy,
  onSelect,
  onAdd,
}: CalendarMonthViewProps) {
  const { t, tf, locale } = useLanguage();
  const hintId = useId();
  const tableRef = useRef<HTMLTableElement>(null);
  const pendingFocus = useRef(false);
  const month = parseDateKey(anchor).getMonth();
  const currentYear = parseDateKey(todayKey).getFullYear();
  const weekdayShort = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const weekdayNarrow = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const weekdayLong = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const weeks = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));

  // Tras moverse con el teclado, el foco sigue al día seleccionado (aunque
  // la cuadrícula haya cambiado de mes).
  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    tableRef.current?.querySelector<HTMLElement>(`[data-day="${selectedKey}"]`)?.focus();
  });

  const onKeyDown = (event: KeyboardEvent<HTMLElement>, key: string) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(key);
      return;
    }
    const target = keyboardTarget(key, event.key);
    if (!target) return;
    event.preventDefault();
    pendingFocus.current = true;
    onSelect(target);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <p id={hintId} className="sr-only">
        {t("calViewGridHint")}
      </p>
      <table
        ref={tableRef}
        role="grid"
        aria-labelledby={labelledBy}
        aria-describedby={hintId}
        aria-busy={busy || undefined}
        className="w-full table-fixed border-collapse"
      >
        <thead>
          <tr role="row">
            {weeks[0].map((day) => (
              <th
                key={day.getDay()}
                role="columnheader"
                scope="col"
                className="bg-secondary-soft py-3 text-sm font-semibold text-secondary"
              >
                {/* La abreviatura es visual; los lectores de pantalla oyen el nombre completo. */}
                <span aria-hidden className="md:hidden">
                  {weekdayNarrow.format(day)}
                </span>
                <span aria-hidden className="hidden md:inline">
                  {capitalizeFirst(weekdayShort.format(day).replace(".", ""), locale)}
                </span>
                <span className="sr-only">{weekdayLong.format(day)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={formatDateKey(week[0])} role="row">
              {week.map((day) => {
                const key = formatDateKey(day);
                const tasks = tasksByDay.get(key) ?? [];
                const isToday = key === todayKey;
                const selected = key === selectedKey;
                const outside = day.getMonth() !== month;
                const hidden = tasks.length - CHIPS_PER_DAY;
                const label = [
                  longDayLabel(day, locale, currentYear),
                  isToday ? t("calViewDayIsToday") : null,
                  tasks.length
                    ? countLabel(tasks.length, { one: "calViewDayTasksOne", many: "calViewDayTasksMany" }, t, tf)
                    : null,
                ]
                  .filter(Boolean)
                  .join(", ");
                return (
                  <td
                    key={key}
                    role="gridcell"
                    data-day={key}
                    tabIndex={selected ? 0 : -1}
                    aria-selected={selected}
                    aria-current={isToday ? "date" : undefined}
                    onClick={() => onSelect(key)}
                    onDoubleClick={() => onAdd(key)}
                    onKeyDown={(event) => onKeyDown(event, key)}
                    className={cn(
                      "relative cursor-pointer select-none border-t border-rule p-0 align-top transition-colors [&:not(:first-child)]:border-l",
                      "outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-5px] focus-visible:outline-foreground",
                      selected ? "bg-accent-soft" : cn("hover:bg-muted-soft", outside && "bg-background"),
                    )}
                  >
                    {selected ? (
                      <span aria-hidden className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-accent" />
                    ) : null}
                    <div className="calendar-day relative flex flex-col items-center gap-1 pt-1 text-sm md:px-1.5">
                      <span
                        aria-hidden
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-full tabular-nums",
                          isToday && "agenda-today",
                          !isToday && selected && "font-semibold text-accent-strong",
                          !isToday && !selected && (outside ? "text-subtle" : "text-foreground"),
                        )}
                      >
                        {day.getDate()}
                      </span>
                      {/* Nombre desde el contenido (no aria-label): así incluye
                          los títulos visibles de las tareas (WCAG 2.5.3). */}
                      <span className="sr-only">
                        {label}
                        {tasks.length ? ":" : ""}
                      </span>
                      {tasks.length ? (
                        <span aria-hidden className="calendar-dots flex gap-0.5">
                          {tasks.slice(0, DOTS_PER_DAY).map((task) => (
                            <SubjectDot key={task.id} task={task} className="h-1.5 w-1.5" />
                          ))}
                        </span>
                      ) : null}
                      {tasks.length ? (
                        <div className="calendar-tasks -mx-0.5 hidden w-full space-y-0.5">
                          {tasks.slice(0, CHIPS_PER_DAY).map((task) => (
                            <Link
                              key={task.id}
                              href={routes.protected.taskDetail(task.id)}
                              onDoubleClick={(event) => event.stopPropagation()}
                              tabIndex={-1}
                              title={task.title}
                              className={cn(
                                "flex min-h-6 items-center gap-1.5 rounded px-1 text-xs hover:bg-muted-soft",
                                task.status === "COMPLETADA" ? "text-muted line-through" : "text-foreground",
                              )}
                            >
                              <SubjectDot task={task} className="h-2 w-2" />
                              <span className="truncate">{task.title}</span>
                            </Link>
                          ))}
                          {hidden > 0 ? (
                            <p aria-hidden className="absolute top-1.5 right-2 text-xs tabular-nums text-muted">
                              {tf("calViewMore", { count: hidden })}
                            </p>
                          ) : null}
                        </div>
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

/** Reserva el mismo espacio que la cuadrícula para evitar saltos al cargar. */
export function CalendarMonthSkeleton() {
  return (
    <div aria-hidden className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="grid grid-cols-7 py-3.5">
        {Array.from({ length: 7 }, (_, i) => (
          <Skeleton key={i} className="mx-auto h-4 w-6" />
        ))}
      </div>
      <div className="grid grid-cols-7">
        {Array.from({ length: 42 }, (_, i) => (
          <div
            key={i}
            className="calendar-day flex flex-col items-center gap-1.5 border-t border-rule pt-2.5 [&:not(:nth-child(7n+1))]:border-l md:px-2.5"
          >
            <Skeleton className="h-5 w-5 rounded-full" />
            {i % 5 === 2 ? <Skeleton className="hidden h-4 w-4/5 md:block" /> : null}
          </div>
        ))}
      </div>
    </div>
  );
}
