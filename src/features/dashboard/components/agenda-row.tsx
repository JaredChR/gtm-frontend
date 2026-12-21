"use client";

import { Checkbox } from "@/shared/ui/input";
import Link from "next/link";
import type { ReactNode } from "react";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import type { Task } from "@/types/task";

interface TaskCheckProps {
  task: Task;
  disabled?: boolean;
  onToggle: (task: Task) => void;
}

/** Casilla nativa con área táctil de 44 px y nombre descriptivo. */
export function TaskCheck({ task, disabled, onToggle }: TaskCheckProps) {
  const { tf } = useLanguage();
  const done = task.status === "COMPLETADA";
  return (
    <label className="-m-2.5 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center">
      <Checkbox
        tone="success"
        checked={done}
        disabled={disabled}
        onChange={() => onToggle(task)}
        aria-label={tf(done ? "taskToggleReopen" : "taskToggleComplete", { title: task.title })}
      />
    </label>
  );
}

/** Materias de la tarea como puntos de color con nombre (no solo color). */
export function SubjectTags({ task }: { task: Task }) {
  if (!task.labels?.length) return null;
  return (
    <>
      {task.labels.map((label) => (
        <span key={label.id} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="h-2 w-2 rounded-full ring-1 ring-inset ring-black/10"
            style={{ backgroundColor: label.color }}
          />
          {label.name}
        </span>
      ))}
    </>
  );
}

interface AgendaRowProps {
  task: Task;
  /** Texto de la columna temporal (hora o fecha corta). */
  when: string;
  whenDateTime?: string;
  tone?: "default" | "overdue";
  busy?: boolean;
  onToggle: (task: Task) => void;
  action?: ReactNode;
}

/**
 * Fila del «riel» de agenda: columna de hora en cifras tabulares, línea
 * vertical de la pauta y contenido de la tarea.
 */
export function AgendaRow({ task, when, whenDateTime, tone = "default", busy, onToggle, action }: AgendaRowProps) {
  const { t } = useLanguage();
  const done = task.status === "COMPLETADA";
  const high = task.priority === "ALTA";
  return (
    <li className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 sm:grid-cols-[4rem_minmax(0,1fr)]">
      <time
        dateTime={whenDateTime}
        className={cn(
          "pt-3 text-right text-sm tabular-nums",
          tone === "overdue" ? "font-medium text-danger" : "text-muted",
        )}
      >
        {when}
      </time>
      <div className="relative border-l border-border pl-4">
        <span
          aria-hidden
          className={cn(
            "absolute -left-[5px] top-[18px] h-[9px] w-[9px] rounded-full border-2 border-background",
            done ? "bg-success" : tone === "overdue" ? "bg-danger" : high ? "bg-accent" : "bg-border-strong",
          )}
        />
        <div className="flex items-start gap-3 rounded-lg py-2 pr-1 transition-colors">
          <div className="pt-0.5 pl-0.5">
            <TaskCheck task={task} disabled={busy} onToggle={onToggle} />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <Link
              href={routes.protected.taskDetail(task.id)}
              className={cn(
                "block font-medium leading-snug underline-offset-4 hover:underline",
                done && "text-muted",
              )}
            >
              <span className="pencil-strike" data-done={done || undefined}>{task.title}</span>
            </Link>
            {task.labels?.length || high ? (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                {high ? (
                  <span className="font-medium text-accent-strong">{t("taskPriorityHighLong")}</span>
                ) : null}
                <SubjectTags task={task} />
              </p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      </div>
    </li>
  );
}
