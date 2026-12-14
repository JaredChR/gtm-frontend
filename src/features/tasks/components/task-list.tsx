import Link from "next/link";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { Task } from "@/types/task";

interface TaskListProps {
  tasks: Task[];
  onToggle?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  busy?: boolean;
}

function statusVariant(status: Task["status"]) {
  switch (status) {
    case "COMPLETADA":
      return "success" as const;
    case "EN_PROGRESO":
      return "info" as const;
    case "CANCELADA":
      return "danger" as const;
    default:
      return "neutral" as const;
  }
}

function statusLabel(status: Task["status"]) {
  switch (status) {
    case "COMPLETADA":
      return "Completada";
    case "CANCELADA":
      return "Cancelada";
    case "EN_PROGRESO":
      return "En progreso";
    default:
      return "Pendiente";
  }
}

function priorityLabel(priority: Task["priority"]) {
  switch (priority) {
    case "CRITICA":
      return "Crítica";
    case "ALTA":
      return "Alta";
    case "MEDIA":
      return "Media";
    case "BAJA":
      return "Baja";
  }
}

export function TaskList({ tasks, onToggle, onDelete, busy }: TaskListProps) {
  if (!tasks.length) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
          No hay tareas. Cuando crees una, la verás aquí con su estado,
          etiquetas y fecha límite.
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
              <Badge variant={statusVariant(task.status)}>
                {statusLabel(task.status)}
              </Badge>
              {task.dueDate ? (
                <Badge variant="info">Vence: {task.dueDate.slice(0, 10)}</Badge>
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
                <span className="text-xs text-[var(--text-muted)]">Sin etiquetas</span>
              )}
              {task.reminders?.length ? (
                <Badge variant="warning">
                  {task.reminders.length} recordatorio(s)
                </Badge>
              ) : null}
              {task.attachments?.length ? (
                <Badge variant="neutral">
                  {task.attachments.length} adjunto(s)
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
                    {task.status === "COMPLETADA" ? "Reabrir" : "Completar"}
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
                    Eliminar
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
