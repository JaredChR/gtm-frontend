"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, Pencil, RotateCcw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { routes } from "@/config/routes";
import { AttachmentManagerContainer } from "@/features/attachments/containers/attachment-manager-container";
import { labelService } from "@/features/labels/lib/label-service";
import { TaskReminderPanel } from "@/features/reminders/components/task-reminder-panel";
import { SubtaskChecklist } from "@/features/subtasks/components/subtask-checklist";
import { subtaskService } from "@/features/subtasks/lib/subtask-service";
import { ApiClientError } from "@/lib/api-client";
import { formatLocalDateTime } from "@/lib/date-time";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { useNow } from "@/lib/use-now";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Dialog } from "@/shared/ui/dialog";
import { Skeleton } from "@/shared/ui/feedback";
import type { Subtask, Task } from "@/types/task";
import { TaskDetail } from "../components/task-detail";
import { TaskEditForm } from "../components/task-edit-form";
import { TaskLabelsEditor } from "../components/task-labels-editor";
import { invalidateTaskViews } from "../lib/task-queries";
import { taskService } from "../lib/task-service";

/** 404/403: la tarea no existe o no es de esta cuenta. */
function isMissing(error: unknown) {
  return error instanceof ApiClientError && (error.status === 404 || error.status === 403);
}

interface TaskDetailContainerProps {
  taskId: string;
}

/**
 * Detalle de una tarea. Columna principal: notas, pasos y archivos. Lateral:
 * datos de agenda, materias y recordatorios. Editar abre un diálogo; la
 * acción principal es completar (o reabrir) la tarea.
 */
export function TaskDetailContainer({ taskId }: TaskDetailContainerProps) {
  const { t, locale } = useLanguage();
  const queryClient = useQueryClient();
  const router = useRouter();
  const now = useNow();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [labelError, setLabelError] = useState<string | null>(null);
  const [subtaskError, setSubtaskError] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const tareaQuery = useQuery({
    queryKey: ["tarea", taskId],
    queryFn: () => taskService.get(taskId),
    enabled: !confirmDelete,
    // Una tarea ajena o borrada no aparecerá reintentando.
    retry: (count, error) => !isMissing(error) && count < 2,
  });
  const etiquetasQuery = useQuery({ queryKey: ["etiquetas"], queryFn: () => labelService.list() });
  const subtareasQuery = useQuery({
    queryKey: ["subtareas", taskId],
    queryFn: () => subtaskService.list(taskId),
  });

  const messageOf = (err: unknown, fallback: string) =>
    apiErrorMessage(err, t, fallback);
  const invalidarTarea = (saved?: Task) => invalidateTaskViews(queryClient, saved);
  const invalidarSubtareas = () => queryClient.invalidateQueries({ queryKey: ["subtareas", taskId] });

  const estadoMutation = useMutation({
    mutationFn: (estado: "PENDIENTE" | "COMPLETADA") =>
      taskService.update(taskId, { estado, version: tareaQuery.data?.version }),
    onMutate: () => setActionError(null),
    onSuccess: async (updated, estado) => {
      setNotice(t(estado === "COMPLETADA" ? "taskDetailCompletedNotice" : "taskDetailReopenedNotice"));
      await invalidarTarea(updated);
    },
    onError: async (err) => {
      setActionError(messageOf(err, "taskToggleError"));
      await invalidarTarea();
    },
  });

  const eliminarMutation = useMutation({
    mutationFn: () => taskService.remove(taskId),
    onSuccess: async () => {
      router.push(routes.protected.tasks);
      await invalidarTarea();
    },
    onError: (err) => {
      setConfirmDelete(false);
      setActionError(messageOf(err, "taskDeleteError"));
    },
  });

  const etiquetasMutation = useMutation({
    mutationFn: (etiquetasIds: number[]) =>
      taskService.update(taskId, { etiquetasIds, version: tareaQuery.data?.version }),
    onSuccess: async (updated) => {
      setLabelError(null);
      await invalidarTarea(updated);
    },
    onError: async (err) => {
      setLabelError(messageOf(err, "taskLabelsSaveError"));
      await invalidarTarea();
    },
  });

  // Estado y materias comparten versión: guardar uno a la vez evita un conflicto propio.
  const guardando = estadoMutation.isPending || etiquetasMutation.isPending;

  const subtaskCallbacks = {
    onSuccess: async () => {
      setSubtaskError(null);
      await invalidarSubtareas();
    },
    onError: (err: unknown) => setSubtaskError(messageOf(err, "subtasksError")),
  };
  const crearSubtarea = useMutation({
    mutationFn: (titulo: string) => subtaskService.create(taskId, titulo),
    ...subtaskCallbacks,
  });
  const subtasksKey = ["subtareas", taskId];
  // Optimista: la casilla cambia al instante y se revierte si la API falla.
  const alternarSubtarea = useMutation({
    mutationFn: (subtask: Subtask) =>
      subtaskService.update(taskId, subtask.id, { title: subtask.title, completed: !subtask.completed }),
    onMutate: async (subtask) => {
      setSubtaskError(null);
      await queryClient.cancelQueries({ queryKey: subtasksKey });
      const previous = queryClient.getQueryData<Subtask[]>(subtasksKey);
      queryClient.setQueryData<Subtask[]>(subtasksKey, (list) =>
        list?.map((item) => (item.id === subtask.id ? { ...item, completed: !subtask.completed } : item)),
      );
      return { previous };
    },
    onError: (err, _subtask, context) => {
      if (context?.previous) queryClient.setQueryData(subtasksKey, context.previous);
      setSubtaskError(messageOf(err, "subtasksError"));
    },
    onSettled: () => invalidarSubtareas(),
  });
  const eliminarSubtarea = useMutation({
    mutationFn: (subtaskId: string) => subtaskService.remove(subtaskId),
    ...subtaskCallbacks,
  });

  const backLink = (
    <Link
      href={routes.protected.tasks}
      className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
    >
      <ArrowLeft aria-hidden className="size-4" />
      {t("taskDetailBack")}
    </Link>
  );

  if (tareaQuery.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        {backLink}
        <span className="sr-only">{t("taskDetailLoading")}</span>
        <div className="space-y-3 border-b border-border pb-5">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const missing = isMissing(tareaQuery.error);
  const loadError = tareaQuery.isError ? (
    <InlineAlert
      tone="danger"
      title={t(missing ? "taskDetailError" : "taskDetailLoadError")}
      action={
        <Button variant="outline" size="sm" onClick={() => tareaQuery.refetch()}>
          {t("taskDetailRetry")}
        </Button>
      }
    >
      {t(missing ? "taskDetailErrorHint" : "taskLoadErrorHint")}
    </InlineAlert>
  ) : null;

  // Si solo falla una recarga se conserva la tarea, y con ella lo que se esté editando.
  if (missing || !tareaQuery.data) {
    return (
      <div className="space-y-6">
        {backLink}
        {loadError}
      </div>
    );
  }

  const task = tareaQuery.data;
  const subtasks = subtareasQuery.data ?? [];
  const created = formatLocalDateTime(task.createdAt, locale, { dateStyle: "medium" });

  const toggleLabel = (labelId: string) => {
    const actuales = (task.labels ?? []).map((label) => Number(label.id));
    const numero = Number(labelId);
    const siguientes = actuales.includes(numero)
      ? actuales.filter((id) => id !== numero)
      : [...actuales, numero];
    setLabelError(null);
    etiquetasMutation.mutate(siguientes);
  };

  return (
    <div className="space-y-6">
      {backLink}
      {loadError}

      <TaskDetail
        task={task}
        now={now}
        actions={
          <>
            {task.status === "COMPLETADA" ? (
              <Button
                variant="outline"
                className="min-w-0 flex-1 md:flex-none"
                onClick={() => estadoMutation.mutate("PENDIENTE")}
                disabled={guardando}
              >
                <RotateCcw aria-hidden className="size-4 shrink-0" />
                {t("taskDetailReopenButton")}
              </Button>
            ) : (
              <Button
                className="min-w-0 flex-1 leading-tight md:flex-none"
                onClick={() => estadoMutation.mutate("COMPLETADA")}
                disabled={guardando}
              >
                <Check aria-hidden className="size-4 shrink-0" />
                {t("taskDetailCompleteButton")}
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => setEditing(true)}
              title={t("taskDetailEdit")}
              className="w-11 shrink-0 px-0 sm:w-auto sm:px-4"
            >
              <Pencil aria-hidden className="size-4" />
              {/* En móvil solo el icono; el nombre accesible no cambia. */}
              <span className="sr-only sm:not-sr-only">{t("taskDetailEdit")}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setConfirmDelete(true)}
              aria-label={t("taskDeleteConfirmAction")}
              title={t("taskDeleteConfirmAction")}
              className="text-muted hover:bg-danger-soft hover:text-danger"
            >
              <Trash2 aria-hidden className="size-4" />
            </Button>
          </>
        }
      />

      <div aria-live="polite" className="empty:sr-only">
        {notice ? (
          <InlineAlert tone="success" announce={false}>
            {notice}
          </InlineAlert>
        ) : null}
      </div>
      {actionError ? <InlineAlert tone="danger">{actionError}</InlineAlert> : null}

      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-8">
          <section aria-labelledby="notas-titulo" className="space-y-2">
            <h2 id="notas-titulo" className="text-base font-semibold">
              {t("taskDetailNotes")}
            </h2>
            {task.description ? (
              <p className="max-w-[70ch] text-pretty whitespace-pre-line break-words">{task.description}</p>
            ) : (
              <p className="text-sm text-muted">
                {t("taskDetailNoNotes")}{" "}
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="font-medium text-accent-strong underline underline-offset-4"
                >
                  {t("taskDetailAddNotes")}
                </button>
              </p>
            )}
          </section>

          <SubtaskChecklist
            subtasks={subtasks}
            loading={subtareasQuery.isPending}
            error={subtaskError ?? (subtareasQuery.isError ? t("subtasksError") : null)}
            busy={crearSubtarea.isPending || eliminarSubtarea.isPending}
            deletingId={eliminarSubtarea.isPending ? eliminarSubtarea.variables : null}
            onRetry={() => subtareasQuery.refetch()}
            onAdd={(title) => crearSubtarea.mutateAsync(title)}
            onToggle={(subtask) => alternarSubtarea.mutate(subtask)}
            onDelete={(subtaskId) => eliminarSubtarea.mutate(subtaskId)}
          />

          <AttachmentManagerContainer taskId={taskId} />
        </div>

        <aside aria-label={t("taskDetailAside")} className="space-y-6 lg:border-l lg:border-border lg:pl-8">
          <TaskLabelsEditor
            labels={etiquetasQuery.data ?? []}
            selectedIds={(task.labels ?? []).map((label) => label.id)}
            loading={etiquetasQuery.isPending}
            error={labelError ?? (etiquetasQuery.isError ? t("taskLabelsError") : null)}
            busy={guardando}
            onRetry={() => etiquetasQuery.refetch()}
            onToggle={toggleLabel}
          />
          <div className="border-t border-border pt-6">
            <TaskReminderPanel taskId={taskId} />
          </div>
          {created ? (
            <p className="border-t border-border pt-4 text-xs text-muted">
              {t("taskDetailCreated")} <time dateTime={task.createdAt}>{created}</time>
            </p>
          ) : null}
        </aside>
      </div>

      <Dialog
        open={editing}
        onClose={() => setEditing(false)}
        title={t("taskEditTitle")}
        closeLabel={t("shellClose")}
        className="sm:max-w-xl"
      >
        <TaskEditForm
          task={task}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            setNotice(t("taskSaveSuccess"));
          }}
        />
      </Dialog>

      <ConfirmDialog
        open={confirmDelete}
        title={t("taskDeleteConfirmTitle")}
        description={`«${task.title}». ${t("taskDeleteConfirmBody")}`}
        confirmLabel={t("taskDeleteConfirmAction")}
        cancelLabel={t("shellCancel")}
        closeLabel={t("shellClose")}
        busy={eliminarMutation.isPending}
        onConfirm={() => eliminarMutation.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
