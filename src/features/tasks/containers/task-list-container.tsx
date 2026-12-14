"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TaskList } from "../components/task-list";
import { taskService } from "../lib/task-service";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import type { TaskPriority, TaskStatus } from "@/types/task";

export function TaskListContainer() {
  const queryClient = useQueryClient();
  const [titulo, setTitulo] = useState("");
  const [prioridad, setPrioridad] = useState<TaskPriority>("MEDIA");
  const [formError, setFormError] = useState<string | null>(null);

  const tareasQuery = useQuery({
    queryKey: ["tareas"],
    queryFn: () => taskService.list(),
  });

  const invalidarTareas = () =>
    queryClient.invalidateQueries({ queryKey: ["tareas"] });

  const crearMutation = useMutation({
    mutationFn: () => taskService.create({ titulo: titulo.trim(), prioridad }),
    onSuccess: async () => {
      setTitulo("");
      setPrioridad("MEDIA");
      setFormError(null);
      await invalidarTareas();
    },
    onError: (error) => {
      setFormError(error instanceof Error ? error.message : "No se pudo crear la tarea.");
    },
  });

  const estadoMutation = useMutation({
    mutationFn: ({ id, estado }: { id: string; estado: TaskStatus }) =>
      taskService.update(id, { estado }),
    onSuccess: invalidarTareas,
  });

  const eliminarMutation = useMutation({
    mutationFn: (id: string) => taskService.remove(id),
    onSuccess: invalidarTareas,
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (titulo.trim().length < 3) {
      setFormError("El título debe tener al menos 3 caracteres.");
      return;
    }
    crearMutation.mutate();
  };

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          Lista de tareas
        </p>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          Tus tareas y pendientes
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Crea, completa y elimina tareas reales de tu cuenta académica.
        </p>
      </div>

      <Card>
        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1">
              <label
                htmlFor="nueva-tarea-titulo"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Nueva tarea
              </label>
              <input
                id="nueva-tarea-titulo"
                value={titulo}
                onChange={(event) => setTitulo(event.target.value)}
                placeholder="Ej. Preparar examen de cálculo"
                className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
                maxLength={120}
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="nueva-tarea-prioridad"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Prioridad
              </label>
              <select
                id="nueva-tarea-prioridad"
                value={prioridad}
                onChange={(event) => setPrioridad(event.target.value as TaskPriority)}
                className="min-h-11 rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)]"
              >
                <option value="BAJA">Baja</option>
                <option value="MEDIA">Media</option>
                <option value="ALTA">Alta</option>
              </select>
            </div>
            <Button type="submit" disabled={crearMutation.isPending} className="min-h-11">
              {crearMutation.isPending ? "Creando…" : "Crear tarea"}
            </Button>
          </form>
          {formError ? (
            <p role="alert" className="mt-2 text-sm font-medium text-[var(--danger)]">
              {formError}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {tareasQuery.isPending ? (
        <Card>
          <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
            Cargando tareas…
          </CardContent>
        </Card>
      ) : tareasQuery.isError ? (
        <Card>
          <CardContent className="space-y-3 py-6 text-sm text-[var(--danger)]">
            <div role="alert">
              <p>No se pudieron cargar las tareas.</p>
            </div>
            <Button type="button" variant="outline" onClick={() => tareasQuery.refetch()}>
              Reintentar
            </Button>
          </CardContent>
        </Card>
      ) : (
        <TaskList
          tasks={tareasQuery.data ?? []}
          onToggle={(task) =>
            estadoMutation.mutate({
              id: task.id,
              estado: task.status === "COMPLETADA" ? "PENDIENTE" : "COMPLETADA",
            })
          }
          onDelete={(task) => eliminarMutation.mutate(task.id)}
          busy={estadoMutation.isPending || eliminarMutation.isPending}
        />
      )}
    </section>
  );
}
