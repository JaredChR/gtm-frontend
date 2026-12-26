"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useId, useMemo, useState } from "react";
import { useController, useForm } from "react-hook-form";
import { z } from "zod";
import { labelService } from "@/features/labels/lib/label-service";
import { cn } from "@/lib/cn";
import { useNow } from "@/lib/use-now";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { isSkippedLocalTime, parseUtcDateTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { DateTimePicker } from "@/shared/ui/date-time-picker";
import { Input, Select, Textarea } from "@/shared/ui/input";
import { TASK_DESCRIPTION_MAX, type Task, type TaskPriority } from "@/types/task";
import { buildDueDate, endOfDayLabel } from "../lib/due-date";
import { invalidateTaskViews } from "../lib/task-queries";
import { taskService } from "../lib/task-service";

const PRIORITIES: { value: TaskPriority; key: string }[] = [
  { value: "BAJA", key: "taskPriorityLow" },
  { value: "MEDIA", key: "taskPriorityMedium" },
  { value: "ALTA", key: "taskPriorityHigh" },
];

interface TaskQuickFormProps {
  /** Fecha inicial `YYYY-MM-DD`; vacía para crear sin vencimiento. */
  defaultDate: string;
  onCreated?: (task: Task) => void;
  onCancel?: () => void;
  cancelLabel?: string;
}

/**
 * Formulario breve de creación: lo esencial para anotar una entrega (título,
 * día, hora, prioridad y materia). Los detalles se editan en la tarea.
 */
export function TaskQuickForm({
  defaultDate,
  onCreated,
  onCancel,
  cancelLabel,
}: TaskQuickFormProps) {
  const { t, tf, locale } = useLanguage();
  const queryClient = useQueryClient();
  const id = useId();
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        titulo: z
          .string()
          .trim()
          .min(3, t("taskValidationTitle"))
          .max(120, t("taskValidationTitle")),
        descripcion: z.string().trim().max(TASK_DESCRIPTION_MAX),
        fecha: z.string(),
        hora: z.string(),
        prioridad: z.enum(["BAJA", "MEDIA", "ALTA"]),
        etiquetaId: z.string(),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      titulo: "",
      descripcion: "",
      fecha: defaultDate,
      hora: "",
      prioridad: "MEDIA",
      etiquetaId: "",
    },
  });

  const labelsQuery = useQuery({
    queryKey: ["etiquetas"],
    queryFn: () => labelService.list(),
  });

  const mutation = useMutation({
    mutationFn: (values: Values) =>
      taskService.create({
        titulo: values.titulo,
        descripcion: values.descripcion || undefined,
        prioridad: values.prioridad,
        fechaVencimiento: buildDueDate(values.fecha, values.hora) ?? undefined,
        etiquetasIds: values.etiquetaId
          ? [Number(values.etiquetaId)]
          : undefined,
      }),
    onSuccess: async (task) => {
      setServerError(null);
      await invalidateTaskViews(queryClient);
      onCreated?.(task);
    },
    onError: (error) =>
      setServerError(
        apiErrorMessage(error, t, "taskCreateError"),
      ),
  });

  const { field: date } = useController({ control, name: "fecha" });
  const { field: time } = useController({ control, name: "hora" });
  const hasDate = Boolean(date.value);
  // Se permite anotar una entrega ya vencida, pero se avisa por si fue un descuido.
  const now = useNow();
  const due = buildDueDate(date.value, time.value);
  const dueAt = parseUtcDateTime(due);
  const overdue = Boolean(dueAt && now && dueAt < now);
  // Día y hora se eligen por separado: solo juntos revelan una hora inexistente.
  const skipped = hasDate && Boolean(time.value) && isSkippedLocalTime(`${date.value}T${time.value}`);
  const titleError = errors.titulo?.message;
  const fieldId = (name: string) => `${id}-${name}`;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      className="space-y-4"
    >
      <div className="space-y-1.5">
        <label
          htmlFor={fieldId("titulo")}
          className="block text-sm font-medium"
        >
          {t("taskQuickTitle")}
        </label>
        <Input
          id={fieldId("titulo")}
          data-autofocus
          autoComplete="off"
          maxLength={120}
          placeholder={t("taskQuickTitlePlaceholder")}
          aria-invalid={titleError ? true : undefined}
          aria-describedby={titleError ? fieldId("titulo-error") : undefined}
          {...register("titulo")}
        />
        {titleError ? (
          <p
            id={fieldId("titulo-error")}
            role="alert"
            className="text-sm text-danger"
          >
            {titleError}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={fieldId("descripcion")}
          className="block text-sm font-medium"
        >
          {t("taskDescriptionLabel")}
        </label>
        <Textarea
          id={fieldId("descripcion")}
          rows={2}
          className="min-h-16"
          maxLength={TASK_DESCRIPTION_MAX}
          placeholder={t("taskDescriptionPlaceholder")}
          {...register("descripcion")}
        />
      </div>
      <div className="grid gap-3 min-[380px]:grid-cols-[minmax(0,1fr)_7.5rem]">
        <div className="space-y-1.5">
          <label
            htmlFor={fieldId("fecha")}
            className="block text-sm font-medium"
          >
            {t("taskQuickDate")}
          </label>
          <DateTimePicker id={fieldId("fecha")} mode="date" value={date.value} onChange={(value) => {
            date.onChange(value);
            if (!value) time.onChange("");
          }} />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor={fieldId("hora")}
            className="block text-sm font-medium"
          >
            {t("taskQuickTime")}
          </label>
          <DateTimePicker
            id={fieldId("hora")}
            mode="time"
            disabled={!hasDate}
            aria-describedby={fieldId("fecha-hint")}
            value={time.value}
            onChange={time.onChange}
          />
        </div>
        <p
          id={fieldId("fecha-hint")}
          aria-live="polite"
          className={cn("col-span-full -mt-1 text-xs", skipped ? "font-medium text-danger" : overdue ? "font-medium text-warning" : "text-muted")}
        >
          {skipped ? t("pickerSkipped") : overdue ? t("taskQuickPastHint") : hasDate ? tf("taskQuickTimeHint", { time: endOfDayLabel(locale) }) : t("taskQuickNoDateHint")}
        </p>
      </div>

      <fieldset className="space-y-1.5">
        <legend className="mb-1.5 text-sm font-medium">
          {t("taskPriorityLabel")}
        </legend>
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-muted-soft p-1">
          {PRIORITIES.map((option) => (
            <label key={option.value} className="relative">
              <input
                type="radio"
                value={option.value}
                className="peer sr-only"
                {...register("prioridad")}
              />
              <span
                className={cn(
                  "flex min-h-11 cursor-pointer items-center justify-center rounded-md text-sm text-muted transition-colors",
                  "peer-checked:bg-surface peer-checked:font-medium peer-checked:text-foreground peer-checked:shadow-sm",
                  "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent",
                )}
              >
                {t(option.key)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label
          htmlFor={fieldId("materia")}
          className="block text-sm font-medium"
        >
          {t("taskQuickSubject")}
        </label>
        <Select id={fieldId("materia")} {...register("etiquetaId")}>
          <option value="">{t("taskQuickNoSubject")}</option>
          {(labelsQuery.data ?? []).map((label) => (
            <option key={label.id} value={label.id}>
              {label.name}
            </option>
          ))}
        </Select>
      </div>

      {serverError ? (
        <p
          role="alert"
          className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {serverError}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
        ) : null}
        <Button type="submit" disabled={mutation.isPending || skipped}>
          {mutation.isPending ? t("taskCreating") : t("taskCreateButton")}
        </Button>
      </div>
    </form>
  );
}
