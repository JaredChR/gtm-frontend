"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import type { CalendarMode } from "../lib/calendar-model";

interface CalendarToolbarProps {
  headingId: string;
  title: string;
  /** Resumen del periodo («9 entregas»); vacío mientras se carga. */
  summary?: string;
  mode: CalendarMode;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onModeChange: (mode: CalendarMode) => void;
}

const MODES: { value: CalendarMode; key: string }[] = [
  { value: "month", key: "calViewMonth" },
  { value: "week", key: "calViewWeek" },
];

/**
 * Título del periodo y controles: anterior/hoy/siguiente y el cambio Mes ·
 * Semana como botones con `aria-pressed` (alternan la vista sin enviar nada).
 */
export function CalendarToolbar({
  headingId,
  title,
  summary,
  mode,
  onPrevious,
  onNext,
  onToday,
  onModeChange,
}: CalendarToolbarProps) {
  const { t } = useLanguage();
  const isMonth = mode === "month";

  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h2 id={headingId} className="text-lg font-semibold tabular-nums">
          {title}
        </h2>
        <p className="min-h-5 text-sm tabular-nums text-muted">{summary}</p>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={onPrevious}
            aria-label={t(isMonth ? "calViewPrevMonth" : "calViewPrevWeek")}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </Button>
          <Button variant="outline" onClick={onToday}>
            {t("calViewToday")}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onNext}
            aria-label={t(isMonth ? "calViewNextMonth" : "calViewNextWeek")}
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </Button>
        </div>

        <div
          role="group"
          aria-label={t("calViewModeLabel")}
          className="inline-flex gap-0.5 rounded-lg border border-border bg-muted-soft p-0.5"
        >
          {MODES.map((option) => {
            const active = option.value === mode;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onModeChange(option.value)}
                className={cn(
                  "min-h-11 rounded-md px-3 text-sm transition-colors",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  active
                    ? "bg-surface font-semibold text-foreground shadow-sm"
                    : "text-muted hover:text-foreground",
                )}
              >
                {t(option.key)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
