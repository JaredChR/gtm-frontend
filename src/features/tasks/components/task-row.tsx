"use client";

import { Clock, Trash2 } from "lucide-react";
import Link from "next/link";
import { routes } from "@/config/routes";
import { SubjectTags, TaskCheck } from "@/features/dashboard/components/agenda-row";
import { cn } from "@/lib/cn";
import { parseUtcDateTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import type { Task } from "@/types/task";
import type { TaskGroupKey } from "../lib/task-groups";

interface TaskRowProps {
  task: Task;
  group: TaskGroupKey;
  busy?: boolean;
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
}

/** Texto de entrega según el grupo: en «Hoy» y «Mañana» basta la hora. */
function useDueLabel(task: Task, group: TaskGroupKey) {
  const { locale } = useLanguage();
  const due = parseUtcDateTime(task.dueDate);
  if (!due) return null;
  // Igual que el detalle («21:00» o «9:00 p. m.»); el espacio fijo evita partir «p. m.».
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" })
    .format(due)
    .replace(/\s/g, "\u00a0");
  if (group === "today" || group === "tomorrow") return time;
  const sameYear = due.getFullYear() === new Date().getFullYear();
  const date = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: sameYear ? undefined : "numeric",
  }).format(due);
  return `${date.replace(/\s/g, "\u00a0")}, ${time}`;
}

/**
 * Fila del listado: casilla para completar, título enlazado al detalle y una
 * línea de metadatos (entrega, prioridad alta, materias). Sin tarjeta por fila.
 */
export function TaskRow({ task, group, busy, onToggle, onDelete }: TaskRowProps) {
  const { t, tf } = useLanguage();
  const done = task.status !== "PENDIENTE";
  const dueLabel = useDueLabel(task, group);
  const high = task.priority === "ALTA" && !done;

  return (
    <li className="flex items-start gap-3 px-3 py-2.5 transition-colors hover:bg-muted-soft/50 sm:px-4">
      <div className="self-stretch border-r border-accent/25 pt-1 pr-3 pl-0.5">
        <TaskCheck task={task} disabled={busy} onToggle={onToggle} />
      </div>
      <div className="min-w-0 flex-1 space-y-1 py-0.5">
        <Link
          href={routes.protected.taskDetail(task.id)}
          className={cn(
            "block font-medium leading-snug text-pretty wrap-anywhere underline-offset-4 hover:underline",
            done && "text-muted",
          )}
        >
          <span className="pencil-strike" data-done={done || undefined}>{task.title}</span>
        </Link>
        {task.description ? (
          <p className="line-clamp-1 text-sm text-muted">{task.description}</p>
        ) : null}
        {dueLabel || high || task.labels?.length || task.status === "CANCELADA" ? (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            {dueLabel ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 tabular-nums",
                  group === "overdue" && "font-medium text-danger",
                )}
              >
                <Clock aria-hidden className="size-3.5" />
                {group === "overdue" ? tf("taskDueWas", { date: dueLabel }) : dueLabel}
              </span>
            ) : null}
            {task.status === "CANCELADA" ? (
              <span className="font-medium">{t("taskStatusCancelled")}</span>
            ) : null}
            {high ? <span className="font-medium text-accent-strong">{t("taskPriorityHighLong")}</span> : null}
            <SubjectTags task={task} />
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => onDelete(task)}
        disabled={busy}
        aria-label={tf("taskDeleteNamed", { title: task.title })}
        title={t("taskDelete")}
        className="-mr-1 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-subtle transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-60"
      >
        <Trash2 aria-hidden className="size-4" />
      </button>
    </li>
  );
}
