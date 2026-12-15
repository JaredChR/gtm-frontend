"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import type { TaskPriority, TaskStatus } from "@/types/task";
import { TaskList } from "../components/task-list";
import { toApiDueDate } from "../components/task-edit-form";
import { taskService } from "../lib/task-service";

export function TaskListContainer() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [prioridad, setPrioridad] = useState<TaskPriority>("MEDIA");
  const [fechaVencimiento, setFechaVencimiento] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<TaskStatus | "">("");
  const [prioridadFiltro, setPrioridadFiltro] = useState<TaskPriority | "">("");

  const filtrosActivos = Boolean(search.trim() || estadoFiltro || prioridadFiltro);

  const tareasQuery = useQuery({
    queryKey: ["tareas", { search: search.trim(), estado: estadoFiltro, prioridad: prioridadFiltro }],
    queryFn: () =>
      taskService.list({
        search: search.trim() || undefined,
        estado: estadoFiltro || undefined,
        prioridad: prioridadFiltro || undefined,
      }),
  });

  const invalidarTareas = () =>
    queryClient.invalidateQueries({ queryKey: ["tareas"] });

  const crearMutation = useMutation({
    mutationFn: () =>
      taskService.create({
        titulo: titulo.trim(),
        descripcion: descripcion.trim() || undefined,
        prioridad,
        fechaVencimiento: toApiDueDate(fechaVencimiento),
      }),
    onSuccess: async () => {
      setTitulo("");
      setDescripcion("");
      setPrioridad("MEDIA");
      setFechaVencimiento("");
      setFormError(null);
      await invalidarTareas();
    },
    onError: (error) => {
      setFormError(error instanceof Error ? error.message : t("taskCreateError"));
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
    if (titulo.trim().length < 3 || titulo.trim().length > 120) {
      setFormError(t("taskValidationTitle"));
      return;
    }
    crearMutation.mutate();
  };

  const clearFilters = () => {
    setSearch("");
    setEstadoFiltro("");
    setPrioridadFiltro("");
  };

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          {t("tasksEyebrow")}
        </p>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          {t("tasksHeading")}
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("tasksSubheading")}
        </p>
      </div>

      <Card>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-3" noValidate>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="nueva-tarea-titulo"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  {t("taskNewTitleLabel")}
                </label>
                <Input
                  id="nueva-tarea-titulo"
                  value={titulo}
                  onChange={(event) => setTitulo(event.target.value)}
                  placeholder={t("taskTitlePlaceholder")}
                  maxLength={120}
                  aria-invalid={formError ? true : undefined}
                  aria-describedby={formError ? "nueva-tarea-error" : undefined}
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="nueva-tarea-descripcion"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  {t("taskDescriptionLabel")}
                </label>
                <Input
                  id="nueva-tarea-descripcion"
                  value={descripcion}
                  onChange={(event) => setDescripcion(event.target.value)}
                  placeholder={t("taskDescriptionPlaceholder")}
                  maxLength={2000}
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
              <div className="space-y-1">
                <label
                  htmlFor="nueva-tarea-prioridad"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  {t("taskPriorityLabel")}
                </label>
                <select
                  id="nueva-tarea-prioridad"
                  value={prioridad}
                  onChange={(event) => setPrioridad(event.target.value as TaskPriority)}
                  className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)]"
                >
                  <option value="BAJA">{t("taskPriorityLow")}</option>
                  <option value="MEDIA">{t("taskPriorityMedium")}</option>
                  <option value="ALTA">{t("taskPriorityHigh")}</option>
                </select>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="nueva-tarea-vencimiento"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  {t("taskDueDateLabel")}
                </label>
                <input
                  id="nueva-tarea-vencimiento"
                  type="datetime-local"
                  value={fechaVencimiento}
                  onChange={(event) => setFechaVencimiento(event.target.value)}
                  className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <Button type="submit" disabled={crearMutation.isPending} className="min-h-11">
                {crearMutation.isPending ? t("taskCreating") : t("taskCreateButton")}
              </Button>
            </div>
            {formError ? (
              <p
                id="nueva-tarea-error"
                role="alert"
                className="text-sm font-medium text-[var(--danger)]"
              >
                {formError}
              </p>
            ) : null}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t("taskFiltersTitle")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label
                htmlFor="filtro-tareas-buscar"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                {t("taskSearchLabel")}
              </label>
              <Input
                id="filtro-tareas-buscar"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("taskSearchPlaceholder")}
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="filtro-tareas-estado"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                {t("taskFilterStatus")}
              </label>
              <select
                id="filtro-tareas-estado"
                value={estadoFiltro}
                onChange={(event) => setEstadoFiltro(event.target.value as TaskStatus | "")}
                className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)]"
              >
                <option value="">{t("taskFilterAll")}</option>
                <option value="PENDIENTE">{t("taskStatusPending")}</option>
                <option value="COMPLETADA">{t("taskStatusCompleted")}</option>
                <option value="CANCELADA">{t("taskStatusCancelled")}</option>
              </select>
            </div>
            <div className="space-y-1">
              <label
                htmlFor="filtro-tareas-prioridad"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                {t("taskFilterPriority")}
              </label>
              <select
                id="filtro-tareas-prioridad"
                value={prioridadFiltro}
                onChange={(event) =>
                  setPrioridadFiltro(event.target.value as TaskPriority | "")
                }
                className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)]"
              >
                <option value="">{t("taskFilterAll")}</option>
                <option value="BAJA">{t("taskPriorityLow")}</option>
                <option value="MEDIA">{t("taskPriorityMedium")}</option>
                <option value="ALTA">{t("taskPriorityHigh")}</option>
              </select>
            </div>
          </div>
          {filtrosActivos ? (
            <Button type="button" variant="outline" onClick={clearFilters}>
              {t("taskClearFilters")}
            </Button>
          ) : null}
        </CardContent>
      </Card>

      {tareasQuery.isPending ? (
        <Card>
          <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
            {t("taskLoading")}
          </CardContent>
        </Card>
      ) : tareasQuery.isError ? (
        <Card>
          <CardContent className="space-y-3 py-6 text-sm text-[var(--danger)]">
            <div role="alert">
              <p>{t("taskLoadError")}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => tareasQuery.refetch()}>
              {t("taskRetry")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <TaskList
          tasks={tareasQuery.data ?? []}
          emptyMessage={filtrosActivos ? t("taskEmptyFiltered") : t("taskNoTasks")}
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
