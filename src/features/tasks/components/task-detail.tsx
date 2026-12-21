"use client";

import { CircleCheck, CircleSlash, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatLocalDateTime, parseUtcDateTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import type { Task } from "@/types/task";
import { priorityLongKey } from "../lib/task-labels";

interface TaskDetailProps {
  task: Task;
  /** Minuto actual; `null` en servidor (no se marca como vencida). */
  now?: Date | null;
  actions?: ReactNode;
}

/**
 * Cabecera del detalle: título, estado y una línea de datos de agenda
 * (entrega, prioridad). El estado se dice con texto e icono, no solo color.
 */
export function TaskDetail({ task, now = null, actions }: TaskDetailProps) {
  const { t, locale } = useLanguage();
  const due = parseUtcDateTime(task.dueDate);
  const overdue = task.status === "PENDIENTE" && due !== null && now !== null && due < now;

  return (
    <header className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-start md:justify-between">
      <div className="min-w-0 space-y-2">
        {task.status === "COMPLETADA" ? (
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
            <CircleCheck aria-hidden className="size-4" />
            {t("taskStatusCompleted")}
          </p>
        ) : task.status === "CANCELADA" ? (
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
            <CircleSlash aria-hidden className="size-4" />
            {t("taskStatusCancelled")}
          </p>
        ) : (
          <p className={cn("text-sm font-medium", overdue ? "text-danger" : "text-muted")}>
            {overdue ? t("taskDetailOverdue") : t("taskStatusPending")}
          </p>
        )}
        <h1
          className={cn(
            "text-2xl font-semibold tracking-tight text-balance break-words sm:text-3xl",
            task.status !== "PENDIENTE" && "text-muted",
          )}
        >
          {task.title}
        </h1>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className={cn("inline-flex items-center gap-1.5 tabular-nums", overdue && "text-danger")}>
            <Clock aria-hidden className="size-4" />
            {due ? (
              <>
                <span className="sr-only">{t("taskDuePrefix")} </span>
                <time dateTime={task.dueDate}>{formatLocalDateTime(task.dueDate, locale)}</time>
              </>
            ) : (
              t("taskDetailNoDue")
            )}
          </span>
          <span className={cn(task.priority === "ALTA" && "font-medium text-accent-strong")}>
            {t(priorityLongKey[task.priority])}
          </span>
        </p>
      </div>
      {actions ? (
        <div className="flex w-full items-center gap-2 md:w-auto md:shrink-0">{actions}</div>
      ) : null}
    </header>
  );
}
