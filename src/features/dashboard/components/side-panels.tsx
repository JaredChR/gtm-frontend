"use client";

import Link from "next/link";
import { routes } from "@/config/routes";
import { formatDateKey, addDays } from "@/features/calendar/lib/calendar-dates";
import { formatLocalTime } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import type { UpcomingDay } from "../lib/today-model";
import { SubjectTags } from "./agenda-row";

function PanelHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-3 font-semibold">
      {children}
    </h2>
  );
}

/** Próximos 7 días agrupados por fecha. */
export function UpcomingPanel({ now, days }: { now: Date; days: UpcomingDay[] }) {
  const { t, locale } = useLanguage();
  const tomorrowKey = formatDateKey(addDays(now, 1));
  const dayFormat = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "short" });

  return (
    <section aria-labelledby="hoy-proximos">
      <PanelHeading id="hoy-proximos">{t("todayUpcomingTitle")}</PanelHeading>
      {days.length === 0 ? (
        <p className="text-sm text-muted">{t("todayUpcomingEmpty")}</p>
      ) : (
        <ol className="space-y-4">
          {days.map((day) => (
            <li key={day.key}>
              <h3 className="mb-1 text-xs font-medium text-subtle first-letter:uppercase">
                <time dateTime={day.key}>{day.key === tomorrowKey ? t("todayTomorrow") : dayFormat.format(day.date)}</time>
              </h3>
              <ul className="divide-y divide-rule">
                {day.tasks.map((task) => (
                  <li key={task.id} className="flex items-baseline gap-3 py-1.5">
                    <span className="w-11 shrink-0 text-xs tabular-nums text-muted">
                      {formatLocalTime(task.dueDate, locale)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={routes.protected.taskDetail(task.id)}
                        className="block truncate text-sm underline-offset-4 hover:underline"
                      >
                        {task.title}
                      </Link>
                      {task.labels?.length ? (
                        <p className="flex flex-wrap gap-x-3 text-xs text-muted">
                          <SubjectTags task={task} />
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

interface StatsPanelProps {
  stats?: { pendientes: number; completadas: number; total: number };
}

/** Resumen numérico compacto, secundario frente a la agenda. */
export function StatsPanel({ stats }: StatsPanelProps) {
  const { t } = useLanguage();
  if (!stats) return null;
  const items = [
    { label: t("todayStatsPending"), value: stats.pendientes },
    { label: t("todayStatsCompleted"), value: stats.completadas },
    { label: t("todayStatsTotal"), value: stats.total },
  ];
  return (
    <section aria-labelledby="hoy-resumen">
      <h2 id="hoy-resumen" className="sr-only">
        {t("todayStatsTitle")}
      </h2>
      <dl className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col-reverse items-center gap-0.5 px-2 py-3">
            <dt className="text-xs text-muted">{item.label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
