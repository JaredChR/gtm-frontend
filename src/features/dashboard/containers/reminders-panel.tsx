"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BellRing, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { routes } from "@/config/routes";
import { ReminderAlertSettings } from "@/features/reminders/components/reminder-alert-settings";
import { ReminderList } from "@/features/reminders/components/reminder-list";
import { reminderService } from "@/features/reminders/lib/reminder-service";
import { formatLocalDateTime, parseUtcDateTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import type { Reminder } from "@/types/reminder";
import type { Task } from "@/types/task";

const UPCOMING_LIMIT = 3;
const time = (reminder: Reminder) => parseUtcDateTime(reminder.remindAt)?.getTime() ?? 0;

interface RemindersPanelProps {
  now: Date;
  tasksById: Map<string, Task>;
}

/**
 * Avisos internos: primero los notificados sin leer (con acción), después los
 * próximos. El listado completo con sus acciones queda desplegable.
 */
export function RemindersPanel({ now, tasksById }: RemindersPanelProps) {
  const { t, tf, locale } = useLanguage();
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState<string | null>(null);
  const query = useQuery({ queryKey: ["recordatorios"], queryFn: () => reminderService.listAll() });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["recordatorios"] });

  const readMutation = useMutation({
    mutationFn: (id: string) => reminderService.markRead(id),
    onSuccess: async () => {
      setActionError(null);
      await invalidate();
    },
    onError: () => setActionError(t("reminderMarkReadError")),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => reminderService.remove(id),
    onSuccess: async () => {
      setActionError(null);
      await invalidate();
    },
    onError: () => setActionError(t("reminderDeleteError")),
  });

  const all = useMemo(() => query.data ?? [], [query.data]);
  const unread = useMemo(() => all.filter((r) => r.status === "NOTIFICADO").sort((a, b) => time(b) - time(a)), [all]);
  const upcoming = useMemo(
    () =>
      all
        .filter((r) => r.status === "PENDIENTE" && time(r) > now.getTime())
        .sort((a, b) => time(a) - time(b))
        .slice(0, UPCOMING_LIMIT),
    [all, now],
  );

  const title = (reminder: Reminder) =>
    tasksById.get(reminder.taskId)?.title ?? tf("todayReminderFallback", { id: reminder.taskId });
  const when = (reminder: Reminder) =>
    formatLocalDateTime(reminder.remindAt, locale, {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <section aria-labelledby="hoy-recordatorios">
      <h2 id="hoy-recordatorios" className="mb-3 font-semibold">
        {t("todayRemindersTitle")}
      </h2>
      {query.isPending ? (
        <div className="h-10 animate-pulse rounded-lg bg-muted-soft" aria-hidden />
      ) : query.isError ? (
        <div role="alert" className="space-y-2">
          <p className="text-sm text-danger">{t("reminderError")}</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>
            {t("reminderRetry")}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {unread.length === 0 && upcoming.length === 0 ? (
            <p className="text-sm text-muted">{t("todayRemindersEmpty")}</p>
          ) : (
            <ul className="space-y-2">
              {unread.map((reminder) => (
                <li key={reminder.id} className="rounded-lg bg-secondary-soft p-3">
                  <div className="flex items-start gap-3">
                    <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-secondary">{t("reminderStatusNotified")}</p>
                      <Link
                        href={routes.protected.taskDetail(reminder.taskId)}
                        className="block truncate text-sm font-medium underline-offset-4 hover:underline"
                      >
                        {title(reminder)}
                      </Link>
                      <p className="text-xs tabular-nums text-muted">{when(reminder)}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 w-full"
                    disabled={readMutation.isPending}
                    onClick={() => readMutation.mutate(reminder.id)}
                  >
                    {readMutation.isPending && readMutation.variables === reminder.id
                      ? t("reminderMarkingRead")
                      : t("reminderMarkRead")}
                  </Button>
                </li>
              ))}
              {upcoming.map((reminder) => (
                <li key={reminder.id} className="flex items-start gap-3">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0 text-subtle" aria-hidden />
                  <div className="min-w-0">
                    <Link
                      href={routes.protected.taskDetail(reminder.taskId)}
                      className="block truncate text-sm underline-offset-4 hover:underline"
                    >
                      {title(reminder)}
                    </Link>
                    <p className="text-xs tabular-nums text-muted">{when(reminder)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <ReminderAlertSettings />
          {actionError ? (
            <p role="alert" className="text-sm text-danger">
              {actionError}
            </p>
          ) : null}
          {all.length > 0 ? (
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium text-accent-strong [&::-webkit-details-marker]:hidden">
                <ChevronRight className="h-4 w-4 transition-transform group-open:rotate-90" aria-hidden />
                {tf("todayRemindersAll", { count: all.length })}
              </summary>
              <div className="pt-2">
                <ReminderList
                  reminders={all}
                  busy={readMutation.isPending || deleteMutation.isPending}
                  markingId={readMutation.isPending ? readMutation.variables : null}
                  deletingId={deleteMutation.isPending ? deleteMutation.variables : null}
                  showTaskLink
                  taskTitle={title}
                  onMarkRead={(reminder) => readMutation.mutate(reminder.id)}
                  onDelete={(reminder) => deleteMutation.mutate(reminder.id)}
                />
              </div>
            </details>
          ) : null}
        </div>
      )}
    </section>
  );
}
