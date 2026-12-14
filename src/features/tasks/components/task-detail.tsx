import type { ReactNode } from "react";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { Task } from "@/types/task";

interface TaskDetailProps {
  task: Task;
  labelsEditor?: ReactNode;
  subtasksSlot?: ReactNode;
}

export function TaskDetail({ task, labelsEditor, subtasksSlot }: TaskDetailProps) {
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
            <Badge variant="warning">Vence {task.dueDate}</Badge>
          ) : null}
        </div>
        {task.description ? (
          <p className="text-sm text-[var(--text-primary)]">{task.description}</p>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">Sin descripción</p>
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
            <span className="text-[var(--text-secondary)]">Sin etiquetas</span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {labelsEditor}
        {subtasksSlot}
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recordatorios</h2>
          <ul className="space-y-2">
            {task.reminders?.length ? (
              task.reminders.map((reminder) => (
                <li
                  key={reminder.id}
                  className="flex items-center justify-between rounded-md border border-[var(--border)] px-3 py-2 text-sm"
                >
                  <span>{reminder.remindAt}</span>
                  <Badge variant={reminder.channel === "EMAIL" ? "info" : "neutral"}>
                    {reminder.channel === "EMAIL" ? "Correo" : "In-app"}
                  </Badge>
                </li>
              ))
            ) : (
              <li className="text-sm text-[var(--text-secondary)]">Sin recordatorios aún.</li>
            )}
          </ul>
        </section>
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Adjuntos</h2>
          <ul className="space-y-2">
            {task.attachments?.length ? (
              task.attachments.map((file) => (
                <li
                  key={file.id}
                  className="flex items-center justify-between rounded-md border border-[var(--border)] px-3 py-2 text-sm"
                >
                  <span className="font-medium text-[var(--text-primary)]">
                    {file.fileName}
                  </span>
                  {file.sizeBytes ? (
                    <span className="text-xs text-[var(--text-secondary)]">
                      {(file.sizeBytes / 1024 / 1024).toFixed(1)} MB
                    </span>
                  ) : null}
                </li>
              ))
            ) : (
              <li className="text-sm text-[var(--text-secondary)]">Aún no hay archivos.</li>
            )}
          </ul>
        </section>
      </CardContent>
    </Card>
  );
}
