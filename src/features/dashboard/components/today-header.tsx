"use client";

import { formatDateKey } from "@/features/calendar/lib/calendar-dates";
import { toUtcIsoString } from "@/lib/date-time";
import { useLanguage } from "@/providers/language-provider";
import { Progress } from "@/shared/ui/feedback";
import { StudyBreak } from "@/shared/brand/sketches";
import { greetingKey } from "../lib/today-model";

interface TodayHeaderProps {
  now: Date;
  name?: string;
  done: number;
  total: number;
}

/**
 * Hoja del día: ficha con el número grande y el marcapáginas de la marca,
 * saludo, reloj con la fecha local y progreso de las entregas de hoy.
 */
export function TodayHeader({ now, name, done, total }: TodayHeaderProps) {
  const { t, tf, locale } = useLanguage();
  const firstName = name?.trim().split(/\s+/)[0];
  const key = greetingKey(now);
  const greeting = firstName ? tf(key, { name: firstName }) : t(`${key}Anon`);
  const month = new Intl.DateTimeFormat(locale, { month: "short" }).format(now).replace(".", "");
  const fullDate = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(now);

  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <div
          aria-hidden
          className="relative flex h-20 w-16 -rotate-3 shrink-0 flex-col items-center justify-center rounded-lg border-2 border-foreground bg-surface shadow-[3px_3px_0_var(--secondary)]"
        >
          <span className="absolute right-1 top-0 h-4 w-2.5 bg-accent [clip-path:polygon(0_0,100%_0,100%_100%,50%_72%,0_100%)]" />
          <span className="text-sm font-semibold text-accent-strong first-letter:uppercase">{month}</span>
          <span className="text-4xl font-semibold leading-none tabular-nums">{now.getDate()}</span>
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-balance wrap-anywhere sm:text-4xl">{greeting}</h1>
        </div>
      </div>
      <StudyBreak className="hidden w-28 shrink-0 xl:block" />
      <div className="w-full space-y-2 sm:w-52 sm:shrink-0 xl:w-64">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 sm:block">
          <time
            dateTime={toUtcIsoString(now)}
            className="block text-3xl font-semibold leading-tight tracking-tight whitespace-nowrap tabular-nums"
          >
            {new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(now)}
          </time>
          <time dateTime={formatDateKey(now)} className="block text-sm font-medium text-accent-strong first-letter:uppercase">
            {fullDate}
          </time>
        </div>
        <p className="text-sm tabular-nums text-muted">
          {total > 0 ? tf("todayProgress", { done, total }) : t("todayProgressEmpty")}
        </p>
        <Progress value={done} max={Math.max(total, 1)} label={t("todayProgressLabel")} />
      </div>
    </header>
  );
}
