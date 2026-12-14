"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo } from "react";
import { formatDateKey, toApiDateTime } from "@/features/calendar/lib/calendar-dates";
import { calendarService } from "@/features/calendar/lib/calendar-service";
import { formatLocalTime } from "@/lib/date-time";
import { taskService } from "@/features/tasks/lib/task-service";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";

export function DashboardOverviewContainer() {
  const { t, lang } = useLanguage();
  const today = useMemo(() => new Date(), []);
  const todayKey = formatDateKey(today);
  const locale = lang === "en" ? "en-US" : "es-CR";

  const statsQuery = useQuery({
    queryKey: ["tareas", "estadisticas"],
    queryFn: () => taskService.getStats(),
  });

  const todayQuery = useQuery({
    queryKey: ["calendario", "hoy", todayKey],
    queryFn: () =>
      calendarService.listRange(toApiDateTime(todayKey), toApiDateTime(todayKey, true)),
  });

  const formattedToday = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(today);

  const stats = statsQuery.data;
  const isLoading = statsQuery.isPending || todayQuery.isPending;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          {t("dashboardEyebrow")}
        </p>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
          {t("dashboardTitle")}
        </h1>
        <p className="text-sm capitalize text-[var(--text-secondary)]">
          {formattedToday}
        </p>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("dashboardDescription")}
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
            {t("dashboardLoading")}
          </CardContent>
        </Card>
      ) : (
        <>
          {statsQuery.isError ? (
            <Card>
              <CardContent className="space-y-3 py-4">
                <p role="alert" className="text-sm font-medium text-[var(--danger)]">
                  {t("dashboardError")}
                </p>
                <Button type="button" variant="outline" onClick={() => statsQuery.refetch()}>
                  {t("dashboardRetry")}
                </Button>
              </CardContent>
            </Card>
          ) : stats ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: t("dashboardStatsPending"), value: stats.pendientes },
                { label: t("dashboardStatsCompleted"), value: stats.completadas },
                { label: t("dashboardStatsCancelled"), value: stats.canceladas },
                { label: t("dashboardStatsTotal"), value: stats.total },
              ].map((item) => (
                <Card key={item.label}>
                  <CardContent className="space-y-1 py-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                      {item.label}
                    </p>
                    <p className="text-2xl font-semibold text-[var(--text-primary)]">
                      {item.value}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : null}

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {t("dashboardTodayTitle")}
              </h2>
            </CardHeader>
            <CardContent>
              {todayQuery.isError ? (
                <div className="space-y-2">
                  <p role="alert" className="text-sm font-medium text-[var(--danger)]">
                    {t("dashboardTodayError")}
                  </p>
                  <Button type="button" variant="outline" onClick={() => todayQuery.refetch()}>
                    {t("dashboardRetry")}
                  </Button>
                </div>
              ) : !todayQuery.data?.length ? (
                <p className="text-sm text-[var(--text-secondary)]">
                  {t("dashboardTodayEmpty")}
                </p>
              ) : (
                <ul className="space-y-2">
                  {todayQuery.data.map((task) => (
                    <li key={task.id}>
                      <Link
                        href={`/tareas/${task.id}`}
                        className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--muted-soft)]"
                      >
                        <span className="font-medium">{task.title}</span>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {formatLocalTime(task.dueDate, locale)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
