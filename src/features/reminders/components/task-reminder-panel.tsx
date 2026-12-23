"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BellPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { wallNow } from "@/lib/time-zone";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { DateTimePicker } from "@/shared/ui/date-time-picker";
import type { Reminder } from "@/types/reminder";
import { reminderService, toUtcLocalDateTime } from "../lib/reminder-service";
import { ReminderList } from "./reminder-list";

/** Avisos internos de una tarea: lista y alta con fecha y hora local. */
export function TaskReminderPanel({ taskId }: { taskId: string }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [dateTimeLocal, setDateTimeLocal] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const inputId = `reminder-date-${taskId}`;
  const helpId = `reminder-date-help-${taskId}`;
  const errorId = `reminder-date-error-${taskId}`;

  const recordatoriosQuery = useQuery({
    queryKey: ["recordatorios", "tarea", taskId],
    queryFn: () => reminderService.listByTask(taskId),
  });

  const invalidar = () => queryClient.invalidateQueries({ queryKey: ["recordatorios"] });
  const messageOf = (err: unknown, fallback: string) =>
    apiErrorMessage(err, t, fallback);

  const crearMutation = useMutation({
    mutationFn: (programadoParaUtc: string) => reminderService.create(taskId, programadoParaUtc),
    onSuccess: async () => {
      setDateTimeLocal("");
      setFormError(null);
      setActionError(null);
      await invalidar();
    },
    onError: (err) => setFormError(messageOf(err, "reminderCreateError")),
  });

  const leerMutation = useMutation({
    mutationFn: (reminderId: string) => reminderService.markRead(reminderId),
    onSuccess: async () => {
      setActionError(null);
      await invalidar();
    },
    onError: (err) => setActionError(messageOf(err, "reminderMarkReadError")),
  });

  const eliminarMutation = useMutation({
    mutationFn: (reminderId: string) => reminderService.remove(reminderId),
    onSuccess: async () => {
      setActionError(null);
      await invalidar();
    },
    onError: (err) => setActionError(messageOf(err, "reminderDeleteError")),
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selected = dateTimeLocal ? new Date(dateTimeLocal) : null;
    if (!selected || Number.isNaN(selected.getTime())) {
      setFormError(t("reminderValidationDate"));
      return;
    }
    if (selected.getTime() <= wallNow().getTime()) {
      setFormError(t("reminderFutureError"));
      return;
    }
    const utc = toUtcLocalDateTime(dateTimeLocal);
    if (!utc) {
      setFormError(t("reminderValidationDate"));
      return;
    }
    setFormError(null);
    crearMutation.mutate(utc);
  };

  return (
    <section aria-labelledby={`recordatorios-${taskId}`} className="space-y-3">
      <div className="space-y-0.5">
        <h2 id={`recordatorios-${taskId}`} className="text-sm font-semibold">
          {t("reminderSectionTitle")}
        </h2>
        <p className="text-xs text-muted">{t("reminderSectionDescription")}</p>
      </div>

      <ReminderList
        reminders={recordatoriosQuery.data ?? []}
        loading={recordatoriosQuery.isPending}
        error={actionError ?? (recordatoriosQuery.isError ? t("reminderError") : null)}
        busy={crearMutation.isPending || leerMutation.isPending || eliminarMutation.isPending}
        markingId={leerMutation.isPending ? leerMutation.variables : null}
        deletingId={eliminarMutation.isPending ? eliminarMutation.variables : null}
        onRetry={() => recordatoriosQuery.refetch()}
        onMarkRead={(reminder: Reminder) => leerMutation.mutate(reminder.id)}
        onDelete={(reminder: Reminder) => eliminarMutation.mutate(reminder.id)}
      />

      <form onSubmit={onSubmit} className="space-y-2 border-t border-rule pt-3" noValidate>
        <label htmlFor={inputId} className="block text-sm font-medium">
          {t("reminderDateLabel")}
        </label>
        <DateTimePicker
          id={inputId}
          mode="datetime"
          future
          value={dateTimeLocal}
          onChange={(value) => {
            setDateTimeLocal(value);
            setFormError(null);
          }}
          aria-invalid={formError ? true : undefined}
          aria-describedby={formError ? `${errorId} ${helpId}` : helpId}
        />
        <p id={helpId} className="text-xs text-muted">
          {t("reminderDateTimeHelp")}
        </p>
        {formError ? (
          <p id={errorId} role="alert" className="text-sm font-medium text-danger">
            {formError}
          </p>
        ) : null}
        <Button type="submit" variant="outline" className="w-full" disabled={crearMutation.isPending}>
          <BellPlus aria-hidden className="size-4" />
          {crearMutation.isPending ? t("reminderCreating") : t("reminderCreateButton")}
        </Button>
      </form>
    </section>
  );
}
