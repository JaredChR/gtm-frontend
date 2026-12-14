"use client";

import Link from "next/link";
import { formatLocalDate } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { Task } from "@/types/task";

interface TaskListProps {
  tasks: Task[];
  emptyMessage?: string;
  onToggle?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  busy?: boolean;
}

function statusVariant(status: Task["status"]) {
  switch (status) {
    case "COMPLETADA":
      return "success" as const;
    case "CANCELADA":
      return "danger" as const;
    default:
      return "neutral" as const;
  }
}

export function TaskList({
  tasks,
  emptyMessage,
  onToggle,
  onDelete,
  busy,
}: TaskListProps) {
  const { t, lang } = useLanguage();
  const locale = lang === "en" ? "en-US" : "es-CR";

  const statusLabel = (status: Task["status"]) => {
    switch (status) {
      case "COMPLETADA":
        return t("taskStatusCompleted");
      case "CANCELADA":
        return t("taskStatusCancelled");
      default:
        return t("taskStatusPending");
    }
  };

  const priorityLabel = (priority: Task["priority"]) => {
    switch (priority) {
      case "ALTA":
        return t("taskPriorityHigh");
      case "BAJA":
        return t("taskPriorityLow");
      default:
        return t("taskPriorityMedium");
    }
  };

  if (!tasks.length) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
          {emptyMessage ?? t("taskNoTasks")}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <Card key={task.id}>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">
                {priorityLabel(task.priority)}
              </p>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                <Link href={`/tareas/${task.id}`} className="hover:underline">
                  {task.title}
                </Link>
              </h3>
              {task.description ? (
                <p className="text-sm text-[var(--text-secondary)]">{task.description}</p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={statusVariant(task.status)}>{statusLabel(task.status)}</Badge>
              {task.dueDate ? (
                <Badge variant="info">
                  {t("taskDuePrefix")}: {formatLocalDate(task.dueDate, locale)}
                </Badge>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-secondary)]">
            <div className="flex flex-wrap items-center gap-2">
              {task.labels?.length ? (
                task.labels.map((label) => (
                  <span
                    key={label.id}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium"
                    style={{ backgroundColor: `${label.color}1A` }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: label.color }}
                    />
                    {label.name}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[var(--text-muted)]">{t("taskNoLabels")}</span>
              )}
              {task.reminders?.length ? (
                <Badge variant="warning">
                  {task.reminders.length} {t("reminderEyebrow").toLowerCase()}
                </Badge>
              ) : null}
              {task.attachments?.length ? (
                <Badge variant="neutral">
                  {task.attachments.length} {t("attachmentEyebrow").toLowerCase()}
                </Badge>
              ) : null}
            </div>
            {onToggle || onDelete ? (
              <div className="flex flex-wrap gap-2">
                {onToggle ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11"
                    disabled={busy}
                    onClick={() => onToggle(task)}
                  >
                    {task.status === "COMPLETADA" ? t("taskReopen") : t("taskComplete")}
                  </Button>
                ) : null}
                {onDelete ? (
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-11"
                    disabled={busy}
                    onClick={() => onDelete(task)}
                  >
                    {t("taskDelete")}
                  </Button>
                ) : null}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
