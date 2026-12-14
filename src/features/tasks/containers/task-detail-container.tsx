"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TaskDetail } from "../components/task-detail";
import { taskService } from "../lib/task-service";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";

interface TaskDetailContainerProps {
  taskId: string;
}

export function TaskDetailContainer({ taskId }: TaskDetailContainerProps) {
  const queryClient = useQueryClient();
  const tareaQuery = useQuery({
    queryKey: ["tarea", taskId],
    queryFn: () => taskService.get(taskId),
  });

  const completarMutation = useMutation({
    mutationFn: () =>
      taskService.update(taskId, {
        estado: tareaQuery.data?.status === "COMPLETADA" ? "PENDIENTE" : "COMPLETADA",
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["tarea", taskId] });
      await queryClient.invalidateQueries({ queryKey: ["tareas"] });
    },
  });

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          Detalle de tarea
        </p>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          Estado completo y checklist
        </h2>
      </div>

      {tareaQuery.isPending ? (
        <Card>
          <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
            Cargando tarea…
          </CardContent>
        </Card>
      ) : tareaQuery.isError || !tareaQuery.data ? (
        <Card>
          <CardContent className="space-y-3 py-6 text-sm text-[var(--danger)]">
            <div role="alert">
              <p>No se encontró la tarea o no pertenece a tu cuenta.</p>
            </div>
            <Button type="button" variant="outline" onClick={() => tareaQuery.refetch()}>
              Reintentar
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <TaskDetail task={tareaQuery.data} />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => completarMutation.mutate()}
              disabled={completarMutation.isPending}
            >
              {tareaQuery.data.status === "COMPLETADA" ? "Reabrir tarea" : "Marcar como completada"}
            </Button>
            <Link
              href="/tareas"
              className="inline-flex min-h-10 items-center justify-center rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--muted-soft)]"
            >
              Volver a tareas
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
