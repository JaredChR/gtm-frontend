import { Bell, Check, Circle, Clock3, Laptop, LogOut, Monitor, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";

/**
 * Miniaturas ilustrativas de cada función con datos de ejemplo. Son
 * decorativas: el texto de la pestaña y su descripción ya transmiten la
 * información, por eso el contenedor se oculta a tecnologías de asistencia.
 */
export type VignetteKind =
  | "capture"
  | "subjects"
  | "calendar"
  | "subtasks"
  | "reminders"
  | "account";

function Frame({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden
      className="grid min-h-76 place-content-center rounded-2xl border border-border bg-background bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[16px_16px] p-5 sm:p-8"
    >
      <div className="w-full min-w-0 max-w-sm animate-fade-in rounded-xl border border-border bg-surface p-4 text-sm shadow-raised sm:w-sm">
        {children}
      </div>
    </div>
  );
}

const DOT = {
  calc: "bg-secondary",
  phys: "bg-success",
  prog: "bg-accent",
};

function Capture() {
  const { t } = useLanguage();
  return (
    <>
      <div className="flex items-center gap-2 rounded-lg border border-accent px-3 py-2.5 ring-2 ring-accent/20">
        <Plus className="size-4 shrink-0 text-accent" />
        <span className="truncate">{t("landingVigCaptureText")}</span>
        <span className="h-4 w-px animate-pulse bg-foreground" />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-md bg-secondary-soft px-2 py-1 font-medium text-secondary">
          <Clock3 className="size-3.5" />
          {t("landingVigCaptureWhen")}
        </span>
        <span className="rounded-md bg-success-soft px-2 py-1 font-medium text-success">
          {t("landingDemoPhys")}
        </span>
        <span className="ml-auto rounded-md bg-accent px-3 py-1.5 font-semibold text-on-accent">
          {t("landingVigAdd")}
        </span>
      </div>
    </>
  );
}

function Subjects() {
  const { t, tf } = useLanguage();
  const rows = [
    ["landingDemoCalc", DOT.calc, 4],
    ["landingDemoPhys", DOT.phys, 2],
    ["landingDemoProg", DOT.prog, 5],
  ] as const;
  return (
    <ul className="divide-y divide-rule">
      {rows.map(([key, dot, count]) => (
        <li key={key} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
          <span className={cn("size-3 rounded-full", dot)} />
          <span className="font-medium">{t(key)}</span>
          <span className="ml-auto text-xs tabular-nums text-muted">
            {tf("landingVigPending", { count })}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Calendar() {
  const { t } = useLanguage();
  // Mes de ejemplo que empieza en martes; los puntos marcan entregas.
  const marks: Record<number, string> = {
    4: DOT.calc,
    9: DOT.phys,
    11: DOT.prog,
    16: DOT.prog,
    18: DOT.calc,
  };
  return (
    <>
      <p className="mb-3 font-semibold">{t("landingVigMonth")}</p>
      <div className="grid grid-cols-7 gap-y-1 text-center text-xs tabular-nums">
        <span />
        {Array.from({ length: 27 }, (_, index) => {
          const day = index + 1;
          return (
            <span
              key={day}
              className={cn(
                "relative mx-auto grid size-8 place-items-center rounded-full",
                day === 18 ? "bg-accent font-semibold text-on-accent" : "text-muted",
              )}
            >
              {day}
              {marks[day] && day !== 18 ? (
                <span className={cn("absolute bottom-0.5 size-1 rounded-full", marks[day])} />
              ) : null}
            </span>
          );
        })}
      </div>
    </>
  );
}

function Subtasks() {
  const { t } = useLanguage();
  const items = [
    ["landingDemoTask9", true],
    ["landingDemoTask12", true],
    ["landingVigFormat", false],
  ] as const;
  return (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-semibold">{t("landingDemoTask14")}</p>
        <span className="text-xs tabular-nums text-muted">2/3</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-muted-soft">
        <div className="h-full w-2/3 rounded-full bg-success" />
      </div>
      <ul className="mt-3 space-y-2">
        {items.map(([key, done]) => (
          <li key={key} className="flex items-center gap-2.5">
            {done ? (
              <span className="grid size-4.5 place-items-center rounded-full bg-success text-surface">
                <Check className="size-3" strokeWidth={3} />
              </span>
            ) : (
              <Circle className="size-4.5 text-border-strong" />
            )}
            <span className={cn(done && "text-muted line-through")}>{t(key)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Reminders() {
  const { t } = useLanguage();
  return (
    <div className="flex gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary-soft text-secondary">
        <Bell className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-secondary">{t("landingVigReminderLabel")}</p>
        <p className="font-semibold">{t("landingDemoTask13")}</p>
        <p className="mt-0.5 text-xs tabular-nums text-muted">{t("landingVigReminderTime")}</p>
      </div>
    </div>
  );
}

function Account() {
  const { t } = useLanguage();
  const sessions = [
    [Monitor, "landingVigThisDevice", "landingVigActiveNow"],
    [Laptop, "landingVigLibrary", "landingVigTwoDaysAgo"],
  ] as const;
  return (
    <>
      <ul className="divide-y divide-rule">
        {sessions.map(([Icon, name, when]) => (
          <li key={name} className="flex items-center gap-3 py-2.5 first:pt-0">
            <Icon className="size-4.5 shrink-0 text-muted" />
            <span className="min-w-0 flex-1 truncate font-medium">{t(name)}</span>
            <span className="text-xs text-muted">{t(when)}</span>
          </li>
        ))}
      </ul>
      <span className="mt-3 inline-flex items-center gap-2 rounded-md border border-danger/40 px-3 py-1.5 text-xs font-semibold text-danger">
        <LogOut className="size-3.5" />
        {t("landingVigSignOutAll")}
      </span>
    </>
  );
}

const VIGNETTES: Record<VignetteKind, () => ReactNode> = {
  capture: Capture,
  subjects: Subjects,
  calendar: Calendar,
  subtasks: Subtasks,
  reminders: Reminders,
  account: Account,
};

export function FeatureVignette({ kind }: { kind: VignetteKind }) {
  const Content = VIGNETTES[kind];
  return (
    <Frame key={kind}>
      <Content />
    </Frame>
  );
}
