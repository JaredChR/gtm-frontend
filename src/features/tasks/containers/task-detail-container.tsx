"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AttachmentManagerContainer } from "@/features/attachments/containers/attachment-manager-container";
import { labelService } from "@/features/labels/lib/label-service";
import { TaskReminderPanel } from "@/features/reminders/components/task-reminder-panel";
import { SubtaskChecklist } from "@/features/subtasks/components/subtask-checklist";
import { subtaskService } from "@/features/subtasks/lib/subtask-service";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import type { Subtask } from "@/types/task";
import { TaskDetail } from "../components/task-detail";
import { TaskEditForm } from "../components/task-edit-form";
import { TaskLabelsEditor } from "../components/task-labels-editor";
import { taskService } from "../lib/task-service";

interface TaskDetailContainerProps {
  taskId: string;
}

export function TaskDetailContainer({ taskId }: TaskDetailContainerProps) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [labelError, setLabelError] = useState<string | null>(null);
  const [subtaskError, setSubtaskError] = useState<string | null>(null);

  const tareaQuery = useQuery({
    queryKey: ["tarea", taskId],
    queryFn: () => taskService.get(taskId),
  });

  const etiquetasQuery = useQuery({
    queryKey: ["etiquetas"],
    queryFn: () => labelService.list(),
  });

  const subtareasQuery = useQuery({
    queryKey: ["subtareas", taskId],
    queryFn: () => subtaskService.list(taskId),
  });

  const invalidarTarea = async () => {
    await queryClient.invalidateQueries({ queryKey: ["tarea", taskId] });
    await queryClient.invalidateQueries({ queryKey: ["tareas"] });
  };

  const completarMutation = useMutation({
    mutationFn: () =>
      taskService.update(taskId, {
        estado: tareaQuery.data?.status === "COMPLETADA" ? "PENDIENTE" : "COMPLETADA",
      }),
    onSuccess: invalidarTarea,
  });

  const etiquetasMutation = useMutation({
    mutationFn: (etiquetasIds: number[]) =>
      taskService.update(taskId, { etiquetasIds }),
    onSuccess: async () => {
      setLabelError(null);
      await invalidarTarea();
    },
    onError: (err) => {
      setLabelError(
        err instanceof Error ? err.message : t("taskLabelsSaveError"),
      );
    },
  });

  const crearSubtareaMutation = useMutation({
    mutationFn: (titulo: string) => subtaskService.create(taskId, titulo),
    onSuccess: async () => {
      setSubtaskError(null);
      await queryClient.invalidateQueries({ queryKey: ["subtareas", taskId] });
    },
    onError: (err) => {
      setSubtaskError(
        err instanceof Error ? err.message : t("subtasksError"),
      );
    },
  });

  const actualizarSubtareaMutation = useMutation({
    mutationFn: (subtask: Subtask) =>
      subtaskService.update(taskId, subtask.id, {
        title: subtask.title,
        completed: !subtask.completed,
      }),
    onSuccess: async () => {
      setSubtaskError(null);
      await queryClient.invalidateQueries({ queryKey: ["subtareas", taskId] });
    },
    onError: (err) => {
      setSubtaskError(
        err instanceof Error ? err.message : t("subtasksError"),
      );
    },
  });

  const eliminarSubtareaMutation = useMutation({
    mutationFn: (subtaskId: string) => subtaskService.remove(subtaskId),
    onSuccess: async () => {
      setSubtaskError(null);
      await queryClient.invalidateQueries({ queryKey: ["subtareas", taskId] });
    },
    onError: (err) => {
      setSubtaskError(
        err instanceof Error ? err.message : t("subtasksError"),
      );
    },
  });

  const toggleLabel = (labelId: string) => {
    const actuales = (tareaQuery.data?.labels ?? []).map((label) => Number(label.id));
    const numero = Number(labelId);
    const siguientes = actuales.includes(numero)
      ? actuales.filter((id) => id !== numero)
      : [...actuales, numero];
    setLabelError(null);
    etiquetasMutation.mutate(siguientes);
  };

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          {t("taskDetailEyebrow")}
        </p>
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          {t("taskDetailHeading")}
        </h2>
      </div>

      {tareaQuery.isPending ? (
        <Card>
          <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
            {t("taskDetailLoading")}
          </CardContent>
        </Card>
      ) : tareaQuery.isError || !tareaQuery.data ? (
        <Card>
          <CardContent className="space-y-3 py-6 text-sm text-[var(--danger)]">
            <div role="alert">
              <p>{t("taskDetailError")}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => tareaQuery.refetch()}>
              {t("taskDetailRetry")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <TaskDetail
            task={{
              ...tareaQuery.data,
              subtasks: subtareasQuery.data ?? [],
            }}
            labelsEditor={
              <TaskLabelsEditor
                labels={etiquetasQuery.data ?? []}
                selectedIds={(tareaQuery.data.labels ?? []).map((label) => label.id)}
                loading={etiquetasQuery.isPending}
                error={
                  labelError ??
                  (etiquetasQuery.isError ? t("taskLabelsError") : null)
                }
                busy={etiquetasMutation.isPending}
                onRetry={() => etiquetasQuery.refetch()}
                onToggle={toggleLabel}
              />
            }
            subtasksSlot={
              <SubtaskChecklist
                subtasks={subtareasQuery.data ?? []}
                loading={subtareasQuery.isPending}
                error={
                  subtaskError ??
                  (subtareasQuery.isError ? t("subtasksError") : null)
                }
                busy={
                  crearSubtareaMutation.isPending ||
                  actualizarSubtareaMutation.isPending ||
                  eliminarSubtareaMutation.isPending
                }
                deletingId={
                  eliminarSubtareaMutation.isPending
                    ? eliminarSubtareaMutation.variables
                    : null
                }
                onRetry={() => subtareasQuery.refetch()}
                onAdd={(title) => crearSubtareaMutation.mutate(title)}
                onToggle={(subtask) => actualizarSubtareaMutation.mutate(subtask)}
                onDelete={(subtaskId) => eliminarSubtareaMutation.mutate(subtaskId)}
              />
            }
          />
          <TaskEditForm task={tareaQuery.data} />
          <TaskReminderPanel taskId={taskId} />
          <AttachmentManagerContainer taskId={taskId} />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => completarMutation.mutate()}
              disabled={completarMutation.isPending}
            >
              {tareaQuery.data.status === "COMPLETADA"
                ? t("taskDetailReopenButton")
                : t("taskDetailCompleteButton")}
            </Button>
            <Link
              href="/tareas"
              className="inline-flex min-h-10 items-center justify-center rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--muted-soft)]"
            >
              {t("taskDetailBackToList")}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
