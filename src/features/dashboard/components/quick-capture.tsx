"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useController, useForm } from "react-hook-form";
import { z } from "zod";
import { buildDueDate, dateInputValue, endOfDayLabel } from "@/features/tasks/lib/due-date";
import { taskService } from "@/features/tasks/lib/task-service";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { isSkippedLocalTime, parseUtcDateTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { DateTimePicker } from "@/shared/ui/date-time-picker";
import type { Task } from "@/types/task";

interface QuickCaptureProps {
  now: Date;
  onCreated: (task: Task) => Promise<void> | void;
}

/** Captura en línea: título y hora opcional; vence hoy. */
export function QuickCapture({ now, onCreated }: QuickCaptureProps) {
  // `reset()` exige volver a llamar a `register` en cada render; memorizado por
  // React Compiler, el formulario ignoraría lo escrito después del primer envío.
  "use no memo";
  const { t, tf, locale } = useLanguage();
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(
    () =>
      z.object({
        titulo: z.string().trim().min(3, t("taskValidationTitle")).max(120, t("taskValidationTitle")),
        hora: z.string(),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;
  const {
    control,
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { titulo: "", hora: "" } });

  const { field: time } = useController({ control, name: "hora" });
  const mutation = useMutation({
    mutationFn: (values: Values) =>
      taskService.create({
        titulo: values.titulo,
        prioridad: "MEDIA",
        fechaVencimiento: buildDueDate(dateInputValue(now), values.hora) ?? undefined,
      }),
    onSuccess: async (task) => {
      setServerError(null);
      reset();
      setFocus("titulo");
      await onCreated(task);
    },
    onError: (error) =>
      setServerError(apiErrorMessage(error, t, "taskCreateError")),
  });

  const due = parseUtcDateTime(buildDueDate(dateInputValue(now), time.value));
  const overdue = Boolean(time.value && due && due < now);
  const skipped = Boolean(time.value) && isSkippedLocalTime(`${dateInputValue(now)}T${time.value}`);
  const error = errors.titulo?.message ?? (skipped ? t("pickerSkipped") : serverError);

  return (
    <form noValidate onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-1.5">
      {/* En móvil el título ocupa la primera fila; hora y botón comparten la segunda. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1.5 rounded-xl border border-border-strong bg-surface p-1.5 transition-shadow focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
        <Plus className="ml-2 hidden h-5 w-5 shrink-0 text-subtle sm:block" aria-hidden />
        <label htmlFor="captura-hoy" className="sr-only">
          {t("todayCaptureLabel")}
        </label>
        <input
          id="captura-hoy"
          autoComplete="off"
          maxLength={120}
          placeholder={t("todayCapturePlaceholder")}
          aria-invalid={errors.titulo ? true : undefined}
          aria-describedby={error ? "captura-hoy-error" : "captura-hoy-ayuda"}
          className="col-span-2 h-11 min-w-0 bg-transparent px-2 sm:col-span-1 text-base text-foreground placeholder:text-subtle focus:outline-none sm:text-sm"
          {...register("titulo")}
        />
        <label htmlFor="captura-hoy-hora" className="sr-only">
          {t("todayCaptureTime")}
        </label>
        <DateTimePicker
          id="captura-hoy-hora"
          mode="time"
          className="sm:w-32"
          value={time.value}
          onChange={time.onChange}
        />
        <Button type="submit" disabled={mutation.isPending || skipped} className="shrink-0">
          {mutation.isPending ? t("todayCaptureAdding") : t("todayCaptureSubmit")}
        </Button>
      </div>
      {error ? (
        <p id="captura-hoy-error" role="alert" className="px-1 text-sm text-danger">
          {error}
        </p>
      ) : (
        <p id="captura-hoy-ayuda" className="min-h-4 px-1 text-xs text-muted">
          {overdue ? t("todayCapturePast") : time.value ? null : tf("todayCaptureHint", { time: endOfDayLabel(locale) })}
        </p>
      )}
    </form>
  );
}
