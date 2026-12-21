"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import { frames, subjects, totalTasks, week } from "../lib/agenda-script";

const NOTEBOOK_ROWS = [14.5, 20.5, 26.5];
const NOTEBOOK_LINES = [24, 21, 18];

/**
 * Cuaderno del día que acompaña a la demostración: una fila por tarea. Cada
 * tarea completada traza su marca y da un golpe de lápiz; un día nuevo pasa la
 * hoja. Con movimiento reducido solo cambia el estado, sin animación.
 */
function WeekNotebook({ page, done }: { page: number; done: number }) {
  return (
    <span key={page} aria-hidden className="block shrink-0 motion-safe:animate-page-turn">
      <svg
        viewBox="0 0 40 40"
        className={cn("size-8 sm:size-10", done > 0 && "motion-safe:animate-nudge")}
        key={done}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g transform="rotate(-8 20 20)">
          <rect x="8" y="8" width="26" height="28" rx="3" className="fill-accent" />
          <rect x="6" y="6" width="26" height="27" rx="3" className="fill-surface" />
          <path d="M12 3v6m7-6v6m7-6v6" strokeWidth="2.4" />
          {NOTEBOOK_ROWS.map((y, index) => {
            const checked = index < done;
            return (
              <g key={y}>
                <path
                  d={`M10.5 ${y - 1.8}h3.6v3.6h-3.6Z`}
                  strokeWidth="1.3"
                  className={checked ? "stroke-success" : "stroke-muted"}
                />
                <path
                  d={`M17 ${y}h${NOTEBOOK_LINES[index] - 17}`}
                  strokeWidth="1.5"
                  className={cn(
                    "transition-opacity duration-300",
                    checked ? "stroke-muted opacity-40" : "stroke-muted",
                  )}
                />
                {checked && (
                  <path
                    d={`m10.9 ${y - 0.1} 1.5 1.6 3.2-4`}
                    pathLength="1"
                    strokeDasharray="1"
                    strokeWidth="1.7"
                    className={cn("stroke-success", index === done - 1 && "motion-safe:animate-draw")}
                  />
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </span>
  );
}

/** Marca a lápiz; se traza al aparecer salvo con movimiento reducido. */
function PencilCheck({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M5.5 12.8c1.7 1.1 2.9 2.5 4 4.4C11.6 12 14.4 8.4 19 5.6"
        pathLength="1"
        strokeDasharray="1"
        strokeWidth="2.6"
        className="motion-safe:animate-draw"
      />
    </svg>
  );
}

function Sparkle({ className, delay }: { className: string; delay: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className={cn(
        "absolute fill-accent motion-safe:animate-sparkle motion-safe:[animation-fill-mode:backwards]",
        className,
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <path d="M10 0q1 8 10 10-9 2-10 10-1-8-10-10 9-2 10-10Z" />
    </svg>
  );
}

function WeekProgress({ done }: { done: number }) {
  const { t, tf } = useLanguage();
  const label = t("landingPreviewCompleted");
  const finished = done === totalTasks;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={done}
      aria-valuemin={0}
      aria-valuemax={totalTasks}
      aria-valuetext={tf("landingPreviewProgress", { done, total: totalTasks })}
      className="flex items-center justify-center gap-4 border-rule bg-background/60 px-3 py-4 max-md:border-t md:flex-col md:border-l"
    >
      <div className="relative grid size-17 shrink-0 place-items-center md:size-36 lg:size-40">
        <svg aria-hidden viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" fill="none">
          <circle cx="60" cy="60" r="54" strokeWidth="7" className="stroke-border" />
          <circle
            cx="60"
            cy="60"
            r="54"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - (done / totalTasks) * 100}
            strokeLinecap="round"
            strokeWidth="7"
            className={cn(
              "stroke-success",
              done > 0 && "motion-safe:transition-[stroke-dashoffset] motion-safe:duration-500",
            )}
          />
        </svg>
        <span className="flex items-baseline gap-0.5 font-semibold tracking-tight tabular-nums md:gap-1 md:text-4xl">
          <span key={done} className="motion-safe:animate-rise-in">
            {done}
          </span>
          <span className="text-xs font-medium text-muted md:text-xl">/{totalTasks}</span>
        </span>
        {finished && (
          <>
            <Sparkle className="-top-1 -right-1 size-4 md:top-1 md:right-2 md:size-6" delay={0} />
            <Sparkle className="bottom-0 -left-2 size-3 md:bottom-3 md:left-0 md:size-4" delay={120} />
            <Sparkle className="top-1/3 -right-3 size-2.5 md:-right-4 md:size-3.5" delay={220} />
          </>
        )}
      </div>
      <span
        className={cn(
          "text-center text-sm font-medium",
          finished ? "font-semibold text-accent-strong" : "text-muted",
        )}
      >
        {finished ? t("landingPreviewWeekDone") : label}
      </span>
    </div>
  );
}

export function AgendaPreview() {
  const { t } = useLanguage();
  const figure = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState<boolean | null>(null);
  const [inView, setInView] = useState(true);
  const [step, setStep] = useState(1);
  const { day, dayIndex, done, weeklyDone, duration } = frames[step];

  useEffect(() => {
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const stopOnReduce = () => {
      if (motion?.matches) setPlaying(false);
    };
    motion?.addEventListener("change", stopOnReduce);
    const onVisibility: IntersectionObserverCallback = ([entry]) => {
      const visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      setInView(visible);
      // Solo el primer encuentro activa la reproducción. Una pausa manual se conserva.
      if (visible) setPlaying((current) => current ?? !motion?.matches);
    };
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(onVisibility, { threshold: 0.25 });
    if (figure.current) observer?.observe(figure.current);
    return () => {
      motion?.removeEventListener("change", stopOnReduce);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!inView || !playing) return;
    const timer = window.setTimeout(() => setStep((index) => (index + 1) % frames.length), duration);
    return () => window.clearTimeout(timer);
  }, [playing, inView, step, duration]);

  return (
    <figure
      id="agenda"
      ref={figure}
      tabIndex={-1}
      aria-label={t("landingPreviewLabel")}
      className="relative mx-auto w-full max-w-[940px] scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-surface text-left shadow-raised sm:rounded-3xl"
    >
      <figcaption className="flex items-center gap-3 border-b border-rule px-4 py-3 sm:px-8 sm:py-4">
        <WeekNotebook page={day.date} done={done} />
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
          <span className="text-lg font-semibold tracking-tight sm:text-2xl">
            {t("landingPreviewWeek")}
          </span>
          <span className="text-xs text-muted sm:border-l sm:border-border sm:pl-4 sm:text-sm">
            {t("landingPreviewRange")}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          aria-label={t(playing ? "landingAutoPause" : "landingAutoPlay")}
          className="ml-auto inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-medium text-muted transition-colors hover:bg-muted-soft hover:text-foreground sm:px-3"
        >
          {playing ? (
            <Pause aria-hidden className="size-4" fill="currentColor" />
          ) : (
            <Play aria-hidden className="size-4" fill="currentColor" />
          )}
          <span className="hidden sm:inline">
            {t(playing ? "landingAutoPauseShort" : "landingAutoPlayShort")}
          </span>
        </button>
      </figcaption>

      <div className="grid md:grid-cols-[minmax(0,1fr)_26%]">
        <div className="px-3 pt-4 pb-2 sm:px-8 sm:pt-6 sm:pb-4">
          <ol aria-hidden className="grid grid-cols-5 border-b border-rule pb-4">
            {week.map((item, index) => (
              <li
                key={item.date}
                className={cn(
                  "flex flex-col items-center gap-1 text-xs font-medium sm:text-sm",
                  index === dayIndex ? "text-accent" : "text-muted",
                )}
              >
                <span className="sm:hidden">{t(item.shortKey)}</span>
                <span className="hidden sm:block">{t(item.longKey)}</span>
                <span className="relative grid size-9 place-items-center text-lg font-semibold tabular-nums">
                  {item.date}
                  {index === dayIndex && (
                    <svg
                      viewBox="0 0 48 40"
                      className="absolute w-11 stroke-current"
                      fill="none"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    >
                      <path
                        className="motion-safe:animate-draw"
                        pathLength="1"
                        strokeDasharray="1"
                        d="M34 5C17-1 1 11 3 24s21 17 34 9S48 8 30 5Q21 3 14 8"
                      />
                    </svg>
                  )}
                  {index < dayIndex && (
                    <PencilCheck className="absolute -top-1 -right-2.5 size-4 text-success" />
                  )}
                </span>
              </li>
            ))}
          </ol>

          <ol key={day.date} aria-label={`${t(day.longKey)} ${day.date}`}>
            {day.tasks.map((task, index) => {
              const completed = index < done;
              const subject = subjects[task.subject];
              return (
                <li
                  key={task.title}
                  className="group flex min-h-24 items-center gap-2.5 motion-safe:animate-rise-in motion-safe:[animation-fill-mode:backwards] sm:min-h-20 sm:gap-5"
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  <time className="text-xs font-medium tabular-nums text-muted sm:text-sm">
                    {task.time}
                  </time>
                  <span aria-hidden className="relative grid w-6 shrink-0 place-items-center self-stretch">
                    <span className="absolute inset-y-0 w-px bg-border group-first:top-1/2 group-last:bottom-1/2" />
                    {completed ? (
                      <span className="relative grid size-6 place-items-center rounded-full bg-surface">
                        <span className="absolute inset-0 rounded-full bg-success-soft" />
                        <PencilCheck className="relative size-6 text-success" />
                      </span>
                    ) : (
                      <span
                        className={cn(
                          "relative size-2.5 rounded-full ring-4",
                          index === done
                            ? "bg-accent ring-accent-soft"
                            : "bg-border-strong ring-surface",
                        )}
                      />
                    )}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <span className="text-sm font-medium leading-snug lg:text-base">
                      <span
                        data-done={completed || undefined}
                        className={cn("pencil-strike", completed && "text-muted")}
                      >
                        {t(task.title)}
                      </span>
                    </span>
                    <span className={cn("rounded-md px-2 py-1 text-xs font-medium", subject.color)}>
                      {t(subject.label)}
                    </span>
                    <span className="sr-only">
                      {t(completed ? "taskStatusCompleted" : "taskStatusPending")}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <WeekProgress done={weeklyDone} />
      </div>
    </figure>
  );
}
