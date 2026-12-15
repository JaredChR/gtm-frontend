"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  localDateTimeInputToUtc,
  utcToLocalDateTimeInput,
} from "@/lib/date-time";
import { translateApiError } from "@/lib/translate-api-error";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import type { Task } from "@/types/task";
import { taskService } from "../lib/task-service";

export function toDateTimeLocalValue(value?: string) {
  return utcToLocalDateTimeInput(value);
}

export function toApiDueDate(value: string): string | null {
  return localDateTimeInputToUtc(value);
}

export function TaskEditForm({ task }: { task: Task }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        titulo: z
          .string()
          .trim()
          .min(3, t("taskValidationTitle"))
          .max(120, t("taskValidationTitle")),
        descripcion: z.string().max(2000).optional(),
        prioridad: z.enum(["BAJA", "MEDIA", "ALTA"]),
        estado: z.enum(["PENDIENTE", "COMPLETADA", "CANCELADA"]),
        fechaVencimiento: z.string().optional(),
      }),
    [t],
  );

  type EditValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      titulo: task.title,
      descripcion: task.description ?? "",
      prioridad: task.priority,
      estado: task.status,
      fechaVencimiento: toDateTimeLocalValue(task.dueDate),
    },
  });

  const mutation = useMutation({
    mutationFn: (values: EditValues) =>
      taskService.save(task.id, {
        titulo: values.titulo.trim(),
        descripcion: values.descripcion?.trim() ? values.descripcion.trim() : null,
        prioridad: values.prioridad,
        estado: values.estado,
        fechaVencimiento: toApiDueDate(values.fechaVencimiento ?? ""),
      }),
    onSuccess: async (updated) => {
      setSuccess(true);
      setError(null);
      reset({
        titulo: updated.title,
        descripcion: updated.description ?? "",
        prioridad: updated.priority,
        estado: updated.status,
        fechaVencimiento: toDateTimeLocalValue(updated.dueDate),
      });
      await queryClient.invalidateQueries({ queryKey: ["tarea", task.id] });
      await queryClient.invalidateQueries({ queryKey: ["tareas"] });
    },
    onError: (err) => {
      setSuccess(false);
      setError(
        err instanceof Error ? translateApiError(err.message, t) : t("taskSaveError"),
      );
    },
  });

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
          {t("taskEditTitle")}
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("taskEditDescription")}
        </p>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit((values) => {
            setSuccess(false);
            mutation.mutate(values);
          })}
          className="space-y-3"
          noValidate
        >
          <div className="space-y-1">
            <label
              htmlFor="edit-task-title"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              {t("taskNewTitleLabel")}
            </label>
            <Input
              id="edit-task-title"
              maxLength={120}
              aria-invalid={errors.titulo ? true : undefined}
              aria-describedby={errors.titulo ? "edit-task-title-error" : undefined}
              {...register("titulo")}
            />
            {errors.titulo ? (
              <p
                id="edit-task-title-error"
                role="alert"
                className="text-sm font-medium text-[var(--danger)]"
              >
                {errors.titulo.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-1">
            <label
              htmlFor="edit-task-description"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              {t("taskDescriptionLabel")}
            </label>
            <textarea
              id="edit-task-description"
              rows={3}
              maxLength={2000}
              placeholder={t("taskDescriptionPlaceholder")}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
              {...register("descripcion")}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="edit-task-priority"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                {t("taskPriorityLabel")}
              </label>
              <select
                id="edit-task-priority"
                className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)]"
                {...register("prioridad")}
              >
                <option value="BAJA">{t("taskPriorityLow")}</option>
                <option value="MEDIA">{t("taskPriorityMedium")}</option>
                <option value="ALTA">{t("taskPriorityHigh")}</option>
              </select>
            </div>
            <div className="space-y-1">
              <label
                htmlFor="edit-task-status"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                {t("taskFilterStatus")}
              </label>
              <select
                id="edit-task-status"
                className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)]"
                {...register("estado")}
              >
                <option value="PENDIENTE">{t("taskStatusPending")}</option>
                <option value="COMPLETADA">{t("taskStatusCompleted")}</option>
                <option value="CANCELADA">{t("taskStatusCancelled")}</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label
              htmlFor="edit-task-due-date"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              {t("taskDueDateLabel")}
            </label>
            <input
              id="edit-task-due-date"
              type="datetime-local"
              className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
              aria-describedby="edit-task-due-help"
              {...register("fechaVencimiento")}
            />
            <p id="edit-task-due-help" className="text-xs text-[var(--text-secondary)]">
              {t("taskDueDateHelp")}
            </p>
          </div>
          {error ? (
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {error}
            </p>
          ) : null}
          {success ? (
            <p role="status" className="text-sm font-medium text-[var(--success)]">
              {t("taskSaveSuccess")}
            </p>
          ) : null}
          <Button type="submit" className="min-h-11" disabled={mutation.isPending}>
            {mutation.isPending ? t("taskSaving") : t("taskSaveButton")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
