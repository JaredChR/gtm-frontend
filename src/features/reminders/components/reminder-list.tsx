"use client";

import Link from "next/link";
import { useLanguage } from "@/providers/language-provider";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import type { Reminder, ReminderStatus } from "@/types/reminder";
import { parseUtcDateTime } from "../lib/reminder-service";

interface ReminderListProps {
  reminders: Reminder[];
  loading?: boolean;
  error?: string | null;
  busy?: boolean;
  markingId?: string | null;
  deletingId?: string | null;
  showTaskLink?: boolean;
  onRetry?: () => void;
  onMarkRead?: (reminder: Reminder) => void;
  onDelete?: (reminder: Reminder) => void;
}

function statusLabelKey(status: ReminderStatus) {
  switch (status) {
    case "NOTIFICADO":
      return "reminderStatusNotified";
    case "LEIDO":
      return "reminderStatusRead";
    case "CANCELADO":
      return "reminderStatusCancelled";
    default:
      return "reminderStatusPending";
  }
}

function statusVariant(status: ReminderStatus) {
  switch (status) {
    case "NOTIFICADO":
      return "info" as const;
    case "LEIDO":
      return "success" as const;
    case "CANCELADO":
      return "danger" as const;
    default:
      return "warning" as const;
  }
}

export function ReminderList({
  reminders,
  loading,
  error,
  busy,
  markingId,
  deletingId,
  showTaskLink,
  onRetry,
  onMarkRead,
  onDelete,
}: ReminderListProps) {
  const { t, lang } = useLanguage();
  const locale = lang === "en" ? "en-US" : "es-CR";

  const formatDate = (value: string) => {
    const date = parseUtcDateTime(value);
    if (!date) return value;
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  if (loading) {
    return (
      <p className="text-sm text-[var(--text-secondary)]">
        {t("reminderLoading")}
      </p>
    );
  }

  if (error && !reminders.length) {
    return (
      <div className="space-y-2">
        <p role="alert" className="text-sm font-medium text-[var(--danger)]">
          {error}
        </p>
        {onRetry ? (
          <Button type="button" variant="outline" onClick={onRetry}>
            {t("reminderRetry")}
          </Button>
        ) : null}
      </div>
    );
  }

  if (!reminders.length) {
    return (
      <p className="text-sm text-[var(--text-secondary)]">{t("reminderEmpty")}</p>
    );
  }

  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {reminders.map((reminder) => (
          <li
            key={reminder.id}
            className="flex flex-col gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-[var(--text-primary)]">
                  {formatDate(reminder.remindAt)}
                </span>
                <Badge variant={statusVariant(reminder.status)}>
                  {t(statusLabelKey(reminder.status))}
                </Badge>
              </div>
              {showTaskLink ? (
                <Link
                  href={`/tareas/${reminder.taskId}`}
                  className="inline-flex min-h-8 items-center text-xs font-medium text-[var(--accent)] underline"
                >
                  {t("reminderTaskLabel")}: {reminder.taskId}
                </Link>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {onMarkRead && reminder.status === "NOTIFICADO" ? (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-10"
                  disabled={busy}
                  onClick={() => onMarkRead(reminder)}
                >
                  {markingId === reminder.id
                    ? t("reminderMarkingRead")
                    : t("reminderMarkRead")}
                </Button>
              ) : null}
              {onDelete ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-10"
                  disabled={busy}
                  onClick={() => onDelete(reminder)}
                >
                  {deletingId === reminder.id
                    ? t("reminderDeleting")
                    : t("reminderDelete")}
                </Button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {error && reminders.length ? (
        <p role="alert" className="text-sm font-medium text-[var(--danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
