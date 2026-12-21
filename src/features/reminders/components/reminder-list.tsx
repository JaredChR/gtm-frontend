"use client";

import { Bell, BellRing, Check, CircleSlash, Trash2 } from "lucide-react";
import Link from "next/link";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
import { formatLocalDateTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/feedback";
import type { Reminder, ReminderStatus } from "@/types/reminder";

interface ReminderListProps {
  reminders: Reminder[];
  loading?: boolean;
  error?: string | null;
  busy?: boolean;
  markingId?: string | null;
  deletingId?: string | null;
  /** Enlaza cada aviso con su tarea (vista de todos los recordatorios). */
  showTaskLink?: boolean;
  /** Título legible de la tarea del aviso; sin él se usa un texto genérico. */
  taskTitle?: (reminder: Reminder) => string;
  onRetry?: () => void;
  onMarkRead?: (reminder: Reminder) => void;
  onDelete?: (reminder: Reminder) => void;
}

const STATUS: Record<ReminderStatus, { key: string; icon: typeof Bell; className: string }> = {
  PENDIENTE: { key: "reminderStatusPending", icon: Bell, className: "text-muted" },
  NOTIFICADO: { key: "reminderStatusNotified", icon: BellRing, className: "text-accent-strong" },
  LEIDO: { key: "reminderStatusRead", icon: Check, className: "text-success" },
  CANCELADO: { key: "reminderStatusCancelled", icon: CircleSlash, className: "text-muted" },
};

/** Avisos internos en una lista con reglas: fecha, estado (icono y texto) y acciones. */
export function ReminderList({
  reminders,
  loading,
  error,
  busy,
  markingId,
  deletingId,
  showTaskLink,
  taskTitle,
  onRetry,
  onMarkRead,
  onDelete,
}: ReminderListProps) {
  const { t, tf, locale } = useLanguage();

  if (loading) {
    return (
      <div className="space-y-2" aria-busy="true">
        <span className="sr-only">{t("reminderLoading")}</span>
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
    );
  }

  if (error && !reminders.length) {
    return (
      <InlineAlert
        tone="danger"
        action={
          onRetry ? (
            <Button variant="outline" size="sm" onClick={onRetry}>
              {t("reminderRetry")}
            </Button>
          ) : null
        }
      >
        {error}
      </InlineAlert>
    );
  }

  if (!reminders.length) {
    return <p className="text-sm text-muted">{t("reminderEmpty")}</p>;
  }

  return (
    <div className="space-y-2">
      <ul className="divide-y divide-rule">
        {reminders.map((reminder) => {
          const status = STATUS[reminder.status] ?? STATUS.PENDIENTE;
          const when = formatLocalDateTime(reminder.remindAt, locale) || reminder.remindAt;
          return (
            <li key={reminder.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium tabular-nums">
                  <time dateTime={reminder.remindAt}>{when}</time>
                </p>
                <p className={cn("inline-flex items-center gap-1 text-xs", status.className)}>
                  <status.icon aria-hidden className="size-3.5" />
                  <span>{t(status.key)}</span>
                </p>
                {showTaskLink ? (
                  <Link
                    href={routes.protected.taskDetail(reminder.taskId)}
                    className="block truncate text-xs font-medium text-accent-strong underline underline-offset-4"
                  >
                    {taskTitle ? taskTitle(reminder) : t("reminderOpenTask")}
                  </Link>
                ) : null}
              </div>
              <div className="flex items-center gap-1">
                {onMarkRead && reminder.status === "NOTIFICADO" ? (
                  <Button variant="outline" size="sm" disabled={busy} onClick={() => onMarkRead(reminder)}>
                    {markingId === reminder.id ? t("reminderMarkingRead") : t("reminderMarkRead")}
                  </Button>
                ) : null}
                {onDelete ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDelete(reminder)}
                    aria-label={
                      deletingId === reminder.id
                        ? t("reminderDeleting")
                        : tf("reminderDeleteNamed", { date: when })
                    }
                    title={t("reminderDelete")}
                    className="inline-flex size-11 items-center justify-center rounded-lg text-subtle transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-60"
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
    </div>
  );
}
