"use client";

import Link from "next/link";
import { routes } from "@/config/routes";
import { formatDateKey } from "@/features/calendar/lib/calendar-dates";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";

interface MiniMonthProps {
  now: Date;
  gridDays: Date[];
  pendingByDay: Map<string, number>;
}

/** Mes actual en tabla accesible; marca hoy y los días con entregas. */
export function MiniMonth({ now, gridDays, pendingByDay }: MiniMonthProps) {
  const { t, tf, locale } = useLanguage();
  const todayKey = formatDateKey(now);
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(now);
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const weekdayLong = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const weeks = Array.from({ length: 6 }, (_, i) => gridDays.slice(i * 7, i * 7 + 7));

  return (
    <section aria-labelledby="hoy-mes" className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 id="hoy-mes" className="font-semibold first-letter:uppercase">
          {monthLabel}
        </h2>
        <Link
          href={routes.protected.calendar}
          className="text-sm font-medium text-accent-strong underline-offset-4 hover:underline"
        >
          {t("todayCalendarOpen")}
        </Link>
      </div>
      <table className="w-full table-fixed border-collapse text-center text-sm">
        <caption className="sr-only">{t("todayCalendarTitle")}</caption>
        <thead>
          <tr>
            {weeks[0].map((day) => (
              <th key={day.getDay()} scope="col" className="pb-1 text-xs font-medium text-subtle">
                <abbr title={weekdayLong.format(day)} className="no-underline">
                  {weekdayFormat.format(day)}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={formatDateKey(week[0])}>
              {week.map((day) => {
                const key = formatDateKey(day);
                const count = pendingByDay.get(key) ?? 0;
                const isToday = key === todayKey;
                const outside = day.getMonth() !== now.getMonth();
                return (
                  <td key={key} className="p-0.5" aria-current={isToday ? "date" : undefined}>
                    <span
                      className={cn(
                        "relative mx-auto flex h-8 w-8 items-center justify-center rounded-lg tabular-nums",
                        isToday && "bg-accent font-semibold text-on-accent",
                        !isToday && outside && "text-subtle",
                        !isToday && !outside && "text-foreground",
                      )}
                    >
                      {day.getDate()}
                      {count > 0 ? (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute bottom-1 h-1 w-1 rounded-full",
                            isToday ? "bg-on-accent" : "bg-secondary",
                          )}
                        />
                      ) : null}
                      {isToday ? <span className="sr-only">, {t("todayCalendarToday")}</span> : null}
                      {count > 0 ? (
                        <span className="sr-only">, {tf("todayCalendarDayTasks", { count })}</span>
                      ) : null}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
