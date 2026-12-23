"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { BellRing } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { routes } from "@/config/routes";
import { taskService } from "@/features/tasks/lib/task-service";
import { formatLocalTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { Button, buttonClasses } from "@/shared/ui/button";
import { claimNewAlerts, nextPollDelay, notifySystem, playChime, soundEnabled } from "../lib/reminder-alert";
import { reminderService } from "../lib/reminder-service";

const VISIBLE = 3;

/** Anuncia los recordatorios vencidos en cualquier pantalla de la zona privada. */
export function ReminderAlerts() {
  const { t, tf, locale } = useLanguage();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [dismissed, setDismissed] = useState<string[]>([]);
  const { data } = useQuery({
    queryKey: ["recordatorios"],
    queryFn: () => reminderService.listAll(),
    refetchInterval: (query) => nextPollDelay(query.state.data),
    refetchIntervalInBackground: true,
  });
  const unread = useMemo(
    () =>
      (data ?? [])
        .filter((reminder) => reminder.status === "NOTIFICADO")
        .sort((a, b) => b.remindAt.localeCompare(a.remindAt)),
    [data],
  );
  const visible = unread.filter((reminder) => !dismissed.includes(reminder.id)).slice(0, VISIBLE);
  const titles = useQueries({
    queries: visible.map((reminder) => ({
      queryKey: ["tarea", reminder.taskId],
      queryFn: () => taskService.get(reminder.taskId),
    })),
    combine: (results) => results.map((result) => result.data?.title),
  });

  const read = useMutation({
    mutationFn: (id: string) => reminderService.markRead(id),
    // Si falla, sigue sin leer en el panel de recordatorios.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["recordatorios"] }),
  });
  const dismiss = (id: string) => {
    setDismissed((ids) => [...ids, id]);
    read.mutate(id);
  };

  useEffect(() => {
    if (!data) return;
    const fresh = claimNewAlerts(unread);
    if (!fresh.length) return;
    if (soundEnabled()) void playChime();
    for (const reminder of fresh.slice(0, VISIBLE)) {
      const when = formatLocalTime(reminder.remindAt, locale);
      void queryClient
        .ensureQueryData({ queryKey: ["tarea", reminder.taskId], queryFn: () => taskService.get(reminder.taskId) })
        .then((task) => task.title, () => tf("todayReminderFallback", { id: reminder.taskId }))
        .then((title) =>
          notifySystem(reminder.id, title, tf("reminderAlertAt", { time: when }), () =>
            router.push(routes.protected.taskDetail(reminder.taskId)),
          ),
        );
    }
  }, [data, unread, queryClient, router, locale, tf]);

  return (
    <div
      role="alert"
      className="pointer-events-none fixed inset-x-4 top-20 z-50 flex flex-col items-end gap-2 sm:left-auto sm:w-88"
    >
      {visible.map((reminder, index) => {
        const title = titles[index] ?? tf("todayReminderFallback", { id: reminder.taskId });
        return (
          <div
            key={reminder.id}
            className="pointer-events-auto w-full animate-sheet-up rounded-xl border-2 border-accent bg-surface p-4 shadow-raised"
          >
            <div className="flex items-start gap-3">
              <BellRing aria-hidden className="mt-0.5 size-5 shrink-0 text-accent-strong" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted">
                  {tf("reminderAlertAt", { time: formatLocalTime(reminder.remindAt, locale) })}
                </p>
                <p className="font-semibold wrap-anywhere">{title}</p>
              </div>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <Link
                href={routes.protected.taskDetail(reminder.taskId)}
                onClick={() => dismiss(reminder.id)}
                className={buttonClasses("ghost")}
              >
                {t("reminderOpenTask")}
              </Link>
              <Button onClick={() => dismiss(reminder.id)}>{t("reminderAlertDismiss")}</Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
