"use client";

import Link from "next/link";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { Task } from "@/types/task";

interface CalendarPreviewProps {
  tasks: Task[];
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
}

function formatDueDate(value: string | undefined, locale: string, fallback: string) {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function CalendarPreview({
  tasks,
  loading,
  error,
  onRetry,
}: CalendarPreviewProps) {
  const { t, lang } = useLanguage();
  const locale = lang === "en" ? "en-US" : "es-CR";

  return (
    <Card>
      <CardHeader>
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">
            {t("calendarEyebrow")}
          </p>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            {t("calendarUpcomingTitle")}
          </h3>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-[var(--text-primary)]">
        {loading ? (
          <p className="text-[var(--text-secondary)]">{t("calendarLoading")}</p>
        ) : error ? (
          <div className="space-y-2">
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {t("calendarUpcomingError")}
            </p>
            {onRetry ? (
              <Button type="button" variant="outline" onClick={onRetry}>
                {t("calendarRetry")}
              </Button>
            ) : null}
          </div>
        ) : tasks.length ? (
          <ul className="space-y-2">
            {tasks.map((task) => (
              <li key={task.id}>
                <Link
                  href={`/tareas/${task.id}`}
                  className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-[var(--border)] px-3 py-2 hover:bg-[var(--muted-soft)]"
                >
                  <span className="font-medium">{task.title}</span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {formatDueDate(task.dueDate, locale, t("calendarNoDate"))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[var(--text-secondary)]">{t("calendarUpcomingEmpty")}</p>
        )}
      </CardContent>
    </Card>
  );
}
