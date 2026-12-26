"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useController, useForm } from "react-hook-form";
import { z } from "zod";
import { localDateTimeInputToUtc, utcToLocalDateTimeInput } from "@/lib/date-time";
import { apiErrorCode, apiErrorMessage } from "@/lib/translate-api-error";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { DateTimePicker } from "@/shared/ui/date-time-picker";
import { Input, Select, Textarea } from "@/shared/ui/input";
import { TASK_DESCRIPTION_MAX, type Task } from "@/types/task";
import { invalidateTaskViews } from "../lib/task-queries";
import { taskService } from "../lib/task-service";

const labelClass = "block text-sm font-medium";

interface TaskEditFormProps {
  task: Task;
  /** Se llama con la tarea guardada; el contenedor cierra el diálogo y avisa. */
  onSaved: (task: Task) => void;
  onCancel: () => void;
}

/**
 * Formulario completo de la tarea (título, descripción, prioridad, estado y
 * entrega). Se presenta dentro de un diálogo desde el detalle.
 */
export function TaskEditForm({ task, onSaved, onCancel }: TaskEditFormProps) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  // Versión con la que se abrió el formulario. No se actualiza con recargas
  // posteriores: así la API detecta si otra sesión guardó mientras se editaba.
  const [baseVersion] = useState(task.version);

  // Vencimiento tal como se abrió: el campo no guarda segundos ni distingue una
  // hora repetida por el cambio de horario, así que sin tocarlo no se recalcula.
  const [baseDue] = useState(() => ({ value: task.dueDate ?? null, input: utcToLocalDateTimeInput(task.dueDate) }));

  const schema = useMemo(
    () =>
      z.object({
        titulo: z.string().trim().min(3, t("taskValidationTitle")).max(120, t("taskValidationTitle")),
        descripcion: z.string().max(TASK_DESCRIPTION_MAX).optional(),
        prioridad: z.enum(["BAJA", "MEDIA", "ALTA"]),
        estado: z.enum(["PENDIENTE", "COMPLETADA", "CANCELADA"]),
        fechaVencimiento: z.string().optional(),
      }),
    [t],
  );

  type EditValues = z.infer<typeof schema>;

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      titulo: task.title,
      descripcion: task.description ?? "",
      prioridad: task.priority,
      estado: task.status,
      fechaVencimiento: baseDue.input,
    },
  });

  const { field: due } = useController({ control, name: "fechaVencimiento" });
  const mutation = useMutation({
    mutationFn: (values: EditValues) =>
      taskService.save(task.id, {
        titulo: values.titulo.trim(),
        descripcion: values.descripcion?.trim() ? values.descripcion.trim() : null,
        prioridad: values.prioridad,
        estado: values.estado,
        fechaVencimiento:
          (values.fechaVencimiento ?? "") === baseDue.input
            ? baseDue.value
            : localDateTimeInputToUtc(values.fechaVencimiento ?? ""),
        version: baseVersion,
      }),
    onSuccess: async (updated) => {
      setError(null);
      await invalidateTaskViews(queryClient, updated);
      onSaved(updated);
    },
    onError: async (err) => {
      if (apiErrorCode(err) === "CONCURRENT_MODIFICATION") {
        // Se conserva lo escrito; las vistas se recargan para mostrar la versión actual.
        setError(t("taskEditConflict"));
        await invalidateTaskViews(queryClient);
        return;
      }
      setError(apiErrorMessage(err, t, "taskSaveError"));
    },
  });

  return (
    <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <label htmlFor="edit-task-title" className={labelClass}>
          {t("taskQuickTitle")}
        </label>
        <Input
          id="edit-task-title"
          maxLength={120}
          data-autofocus
          aria-invalid={errors.titulo ? true : undefined}
          aria-describedby={errors.titulo ? "edit-task-title-error" : undefined}
          {...register("titulo")}
        />
        {errors.titulo ? (
          <p id="edit-task-title-error" className="text-sm font-medium text-danger">
            {errors.titulo.message}
          </p>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="edit-task-description" className={labelClass}>
          {t("taskDescriptionLabel")}
        </label>
        <Textarea
          id="edit-task-description"
          rows={4}
          maxLength={TASK_DESCRIPTION_MAX}
          placeholder={t("taskDescriptionPlaceholder")}
          {...register("descripcion")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="edit-task-priority" className={labelClass}>
            {t("taskPriorityLabel")}
          </label>
          <Select id="edit-task-priority" {...register("prioridad")}>
            <option value="BAJA">{t("taskPriorityLow")}</option>
            <option value="MEDIA">{t("taskPriorityMedium")}</option>
            <option value="ALTA">{t("taskPriorityHigh")}</option>
          </Select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="edit-task-status" className={labelClass}>
            {t("taskFilterStatus")}
          </label>
          <Select id="edit-task-status" {...register("estado")}>
            <option value="PENDIENTE">{t("taskStatusPending")}</option>
            <option value="COMPLETADA">{t("taskStatusCompleted")}</option>
            <option value="CANCELADA">{t("taskStatusCancelled")}</option>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="edit-task-due-date" className={labelClass}>
          {t("taskQuickDate")}
        </label>
        <DateTimePicker
          id="edit-task-due-date"
          mode="datetime"
          aria-describedby="edit-task-due-help"
          value={due.value}
          onChange={due.onChange}
        />
        <p id="edit-task-due-help" className="text-xs text-muted">
          {t("taskEditDueHelp")}
        </p>
      </div>
      {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel}>
          {t("shellCancel")}
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? t("taskSaving") : t("taskSaveButton")}
        </Button>
      </div>
    </form>
  );
}
