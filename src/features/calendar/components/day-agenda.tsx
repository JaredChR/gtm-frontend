"use client";

import { Plus } from "lucide-react";
import { AgendaRow } from "@/features/dashboard/components/agenda-row";
import { formatLocalTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { EmptyState, Skeleton } from "@/shared/ui/feedback";
import type { Task } from "@/types/task";
import { capitalizeFirst } from "../lib/calendar-model";
import { longDayLabel } from "../lib/day-format";

interface DayTaskListProps {
  tasks: Task[];
  busyIds?: ReadonlySet<string>;
  onToggle: (task: Task) => void;
}

/** Tareas de un día en el riel de agenda (hora · casilla · título · materia). */
export function DayTaskList({ tasks, busyIds, onToggle }: DayTaskListProps) {
  const { locale } = useLanguage();
  return (
    <ul>
      {tasks.map((task) => (
        <AgendaRow
          key={task.id}
          task={task}
          when={formatLocalTime(task.dueDate, locale)}
          whenDateTime={task.dueDate}
          busy={busyIds?.has(task.id)}
          onToggle={onToggle}
        />
      ))}
    </ul>
  );
}

interface DayAgendaProps extends DayTaskListProps {
  headingId: string;
  day: Date;
  isToday: boolean;
  currentYear: number;
  /** Se está cargando el periodo: un día sin tareas aún no es un día vacío. */
  loading?: boolean;
  onAdd: () => void;
}

/** Filas provisionales con la forma del riel de agenda. */
export function DayTaskListSkeleton({ rows = 2 }: { rows?: number }) {
  return (
    <div aria-hidden className="space-y-3 py-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-3 sm:grid-cols-[4rem_minmax(0,1fr)]">
          <Skeleton className="ml-auto h-4 w-10" />
          <Skeleton className="h-5 w-3/4" />
        </div>
      ))}
    </div>
  );
}

/** Agenda del día seleccionado en la vista mensual. */
export function DayAgenda({
  headingId,
  day,
  isToday,
  currentYear,
  tasks,
  loading,
  busyIds,
  onToggle,
  onAdd,
}: DayAgendaProps) {
  const { t, locale } = useLanguage();
  const label = capitalizeFirst(longDayLabel(day, locale, currentYear), locale);
  const pending = loading && !tasks.length;

  return (
    <section aria-labelledby={headingId} aria-busy={loading || undefined}>
      <div className="mb-2 flex items-end justify-between gap-3">
        <div className="min-w-0">
          {isToday ? <p className="text-sm font-medium text-accent-strong">{t("calViewTodayTag")}</p> : null}
          <h2 id={headingId} className="text-lg font-semibold">
            {label}
          </h2>
        </div>
        {tasks.length || pending ? (
          // En móvil solo el icono, para que la fecha no se parta en dos líneas.
          <Button
            variant="outline"
            onClick={onAdd}
            aria-label={t("calViewAddTask")}
            className="w-11 shrink-0 px-0 sm:w-auto sm:px-4"
          >
            <Plus className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">{t("calViewAddTask")}</span>
          </Button>
        ) : null}
      </div>
      {tasks.length ? (
        <DayTaskList tasks={tasks} busyIds={busyIds} onToggle={onToggle} />
      ) : pending ? (
        <DayTaskListSkeleton />
      ) : (
        <EmptyState
          className="rounded-xl border border-dashed border-border-strong/50 px-5"
          title={t("calViewDayEmptyTitle")}
          description={t("calViewDayEmptyHint")}
          action={
            <Button variant="outline" onClick={onAdd}>
              <Plus className="h-4 w-4" aria-hidden />
              {t("calViewAddTask")}
            </Button>
          }
        />
      )}
    </section>
  );
}
