"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useLanguage } from "@/providers/language-provider";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { Reminder } from "@/types/reminder";
import { ReminderList } from "../components/reminder-list";
import { reminderService } from "../lib/reminder-service";

export function ReminderListContainer() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState<string | null>(null);

  const recordatoriosQuery = useQuery({
    queryKey: ["recordatorios"],
    queryFn: () => reminderService.listAll(),
  });

  const invalidar = () =>
    queryClient.invalidateQueries({ queryKey: ["recordatorios"] });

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

  return (
    <Card>
      <CardHeader>
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">
            {t("reminderEyebrow")}
          </p>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            {t("reminderAllTitle")}
          </h3>
        </div>
      </CardHeader>
      <CardContent>
        <ReminderList
          reminders={recordatoriosQuery.data ?? []}
          loading={recordatoriosQuery.isPending}
          error={
            actionError ??
            (recordatoriosQuery.isError ? t("reminderError") : null)
          }
          busy={leerMutation.isPending || eliminarMutation.isPending}
          markingId={leerMutation.isPending ? leerMutation.variables : null}
          deletingId={eliminarMutation.isPending ? eliminarMutation.variables : null}
          showTaskLink
          onRetry={() => recordatoriosQuery.refetch()}
          onMarkRead={(reminder: Reminder) => leerMutation.mutate(reminder.id)}
          onDelete={(reminder: Reminder) => eliminarMutation.mutate(reminder.id)}
        />
      </CardContent>
    </Card>
  );
}
