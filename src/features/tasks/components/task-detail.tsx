"use client";

import type { ReactNode } from "react";
import { formatLocalDateTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { Task } from "@/types/task";

interface TaskDetailProps {
  task: Task;
  labelsEditor?: ReactNode;
  subtasksSlot?: ReactNode;
}

export function TaskDetail({ task, labelsEditor, subtasksSlot }: TaskDetailProps) {
  const { t, lang } = useLanguage();
  const locale = lang === "en" ? "en-US" : "es-CR";

  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">
            {task.title}
          </h1>
          <Badge variant="info">{task.priority}</Badge>
          <Badge>{task.status}</Badge>
          {task.dueDate ? (
            <Badge variant="warning">
              {t("taskDuePrefix")} {formatLocalDateTime(task.dueDate, locale)}
            </Badge>
          ) : null}
        </div>
        {task.description ? (
          <p className="text-sm text-[var(--text-primary)]">{task.description}</p>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">
            {t("taskDetailNoDescription")}
          </p>
        )}
        <div className="flex flex-wrap gap-2 text-xs">
          {task.labels?.length ? (
            task.labels.map((label) => (
              <span
                key={label.id}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 font-medium text-[var(--text-primary)]"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: label.color }}
                />
                {label.name}
              </span>
            ))
          ) : (
            <span className="text-[var(--text-secondary)]">{t("taskDetailNoLabels")}</span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {labelsEditor}
        {subtasksSlot}
      </CardContent>
    </Card>
  );
}
