"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { Reminder } from "@/types/reminder";
import { ReminderList } from "./reminder-list";
import { reminderService, toUtcLocalDateTime } from "../lib/reminder-service";

export function TaskReminderPanel({ taskId }: { taskId: string }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [dateTimeLocal, setDateTimeLocal] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const recordatoriosQuery = useQuery({
    queryKey: ["recordatorios", "tarea", taskId],
    queryFn: () => reminderService.listByTask(taskId),
  });

  const invalidar = () =>
    queryClient.invalidateQueries({ queryKey: ["recordatorios"] });

  const crearMutation = useMutation({
    mutationFn: (programadoParaUtc: string) =>
      reminderService.create(taskId, programadoParaUtc),
    onSuccess: async () => {
      setDateTimeLocal("");
      setFormError(null);
      setActionError(null);
      await invalidar();
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : t("reminderCreateError"));
    },
  });

  const leerMutation = useMutation({
    mutationFn: (reminderId: string) => reminderService.markRead(reminderId),
    onSuccess: async () => {
      setActionError(null);
      await invalidar();
    },
    onError: (err) => {
      setActionError(
        err instanceof Error ? err.message : t("reminderMarkReadError"),
      );
    },
  });

  const eliminarMutation = useMutation({
    mutationFn: (reminderId: string) => reminderService.remove(reminderId),
    onSuccess: async () => {
      setActionError(null);
      await invalidar();
    },
    onError: (err) => {
      setActionError(
        err instanceof Error ? err.message : t("reminderDeleteError"),
      );
    },
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!dateTimeLocal) {
      setFormError(t("reminderValidationDate"));
      return;
    }
    const selected = new Date(dateTimeLocal);
    if (Number.isNaN(selected.getTime())) {
      setFormError(t("reminderValidationDate"));
      return;
    }
    if (selected.getTime() <= Date.now()) {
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
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
          {t("reminderSectionTitle")}
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("reminderSectionDescription")}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <form onSubmit={onSubmit} className="space-y-2" noValidate>
          <div className="space-y-1">
            <label
              htmlFor={`reminder-date-${taskId}`}
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              {t("reminderDateLabel")}
            </label>
            <input
              id={`reminder-date-${taskId}`}
              type="datetime-local"
              value={dateTimeLocal}
              onChange={(event) => {
                setDateTimeLocal(event.target.value);
                setFormError(null);
              }}
              aria-describedby={`reminder-date-help-${taskId}`}
              className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none"
            />
            <p id={`reminder-date-help-${taskId}`} className="text-xs text-[var(--text-secondary)]">
              {t("reminderDateTimeHelp")}
            </p>
          </div>
          {formError ? (
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {formError}
            </p>
          ) : null}
          <Button type="submit" className="min-h-11" disabled={crearMutation.isPending}>
            {crearMutation.isPending
              ? t("reminderCreating")
              : t("reminderCreateButton")}
          </Button>
        </form>

        <ReminderList
          reminders={recordatoriosQuery.data ?? []}
          loading={recordatoriosQuery.isPending}
          error={
            actionError ??
            (recordatoriosQuery.isError ? t("reminderError") : null)
          }
          busy={
            crearMutation.isPending ||
            leerMutation.isPending ||
            eliminarMutation.isPending
          }
          markingId={leerMutation.isPending ? leerMutation.variables : null}
          deletingId={eliminarMutation.isPending ? eliminarMutation.variables : null}
          onRetry={() => recordatoriosQuery.refetch()}
          onMarkRead={(reminder: Reminder) => leerMutation.mutate(reminder.id)}
          onDelete={(reminder: Reminder) => eliminarMutation.mutate(reminder.id)}
        />
      </CardContent>
    </Card>
  );
}
