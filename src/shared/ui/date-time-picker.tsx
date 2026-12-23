"use client";

import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock3 } from "lucide-react";
import { useRef, useState, type AriaAttributes } from "react";
import { addDays, addMonths, formatDateKey, monthGrid, parseDateKey } from "@/features/calendar/lib/calendar-dates";
import { cn } from "@/lib/cn";
import { useNow } from "@/lib/use-now";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { fieldClasses } from "./input";
import { SegmentedControl } from "./segmented";

type Mode = "date" | "time" | "datetime";
interface PickerProps extends Pick<AriaAttributes, "aria-invalid" | "aria-describedby"> {
  id: string;
  mode: Mode;
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  /** Solo admite momentos posteriores al actual. */
  future?: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");
const clockHour = (hour: number, hour12: boolean) => pad(hour12 ? hour % 12 || 12 : hour);
const periods = [{ value: "AM", label: "AM" }, { value: "PM", label: "PM" }];
const formats = [{ value: "12", label: "12 h" }, { value: "24", label: "24 h" }];

export function DateTimePicker({ mode, value = "", onChange, className, future = false, ...props }: PickerProps) {
  const { lang, t, hour12 } = useLanguage();
  const [open, setOpen] = useState(false);
  const title = t(mode === "date" ? "pickerDate" : mode === "time" ? "pickerTime" : "reminderDateLabel");
  const Icon = mode === "time" ? Clock3 : CalendarDays;
  const date = mode !== "time" && value
    ? parseDateKey(value).toLocaleDateString(lang === "es" ? "es-ES" : "en-US", {
        year: "numeric", month: "2-digit", day: "2-digit",
      })
    : "";
  const time = mode === "datetime" ? value.slice(11) : mode === "time" ? value : "";
  const hour = Number(time.slice(0, 2));
  const formatted = time && hour12
    ? `${clockHour(hour, true)}:${time.slice(3, 5)} ${hour < 12 ? "AM" : "PM"}`
    : time;
  const display = [date, formatted].filter(Boolean).join(" ");
  return (
    <>
      <button
        {...props}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={[`${props.id}-value`, props["aria-describedby"]].filter(Boolean).join(" ")}
        onClick={() => setOpen(true)}
        className={cn(fieldClasses, "flex min-h-11 items-center justify-between gap-1 text-left tabular-nums enabled:hover:border-accent", mode === "time" && "px-2", className)}
      >
        <span id={`${props.id}-value`} className={cn(!value && "text-muted")}>{display || (mode === "time" ? "--:--" : title)}</span>
        <Icon aria-hidden className="size-4 shrink-0 text-accent" />
      </button>
      <Dialog open={open} title={title} closeLabel={t("shellClose")} onClose={() => setOpen(false)} className="sm:max-w-sm">
        <PickerPanel mode={mode} value={value} future={future} apply={(next) => {
          onChange(next);
          setOpen(false);
        }} />
      </Dialog>
    </>
  );
}

/** Próxima hora en punto, para no proponer un momento que ya pasó. */
function nextHour() {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0, 0, 0);
  return date;
}

function PickerPanel({ mode, value, future, apply }: {
  mode: Mode; value: string; future: boolean; apply: (value: string) => void;
}) {
  const { t, hour12, setHour12 } = useLanguage();
  const now = useNow();
  const [suggested] = useState(() => future ? nextHour() : new Date());
  const [day, setDay] = useState(() => mode !== "time" && value ? parseDateKey(value) : suggested);
  const time = mode === "datetime"
    ? value.slice(11) || (future ? `${pad(suggested.getHours())}:00` : "")
    : mode === "time" ? value : "";
  const initialHour = Number(time.slice(0, 2) || "12");
  const [hours, setHours] = useState(clockHour(initialHour, hour12));
  const [period, setPeriod] = useState(initialHour < 12 ? "AM" : "PM");
  const [minutes, setMinutes] = useState(time.slice(3, 5) || "00");
  const validHour = hours !== "" && (hour12 ? +hours >= 1 && +hours <= 12 : +hours < 24);
  const valid = mode === "date" || (validHour && minutes !== "" && +minutes < 60);
  const hour24 = hour12 ? +hours % 12 + (period === "PM" ? 12 : 0) : +hours;
  const chosen = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour24, +minutes);
  const past = future && mode === "datetime" && valid && now !== null && chosen <= now;
  function changeFormat(next: string) {
    if (validHour) {
      setHours(clockHour(hour24, next === "12"));
      setPeriod(hour24 < 12 ? "AM" : "PM");
    }
    setHour12(next === "12");
  }
  function stepHour(delta: number) {
    const next = (hour24 + delta + 24) % 24;
    setHours(clockHour(next, hour12));
    setPeriod(next < 12 ? "AM" : "PM");
  }
  function confirm() {
    if (!valid || past) return;
    const date = formatDateKey(day);
    const time = `${pad(hour24)}:${pad(+minutes)}`;
    apply(mode === "date" ? date : mode === "time" ? time : `${date}T${time}`);
  }
  return (
    <div className="space-y-3">
      {mode !== "time" && <Calendar day={day} select={setDay} min={future && now ? now : undefined} />}
      {mode !== "date" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">{t("pickerFormat")}</span>
            <SegmentedControl legend={t("pickerFormat")} options={formats} value={hour12 ? "12" : "24"} onChange={changeFormat} />
          </div>
          <div className="flex items-center justify-center gap-2 rounded-xl bg-muted-soft py-2">
            <TimePart label={t("pickerHours")} value={hours} change={setHours} step={stepHour} />
            <span aria-hidden className="mt-5 text-2xl font-semibold text-muted">:</span>
            <TimePart label={t("pickerMinutes")} value={minutes} change={setMinutes}
              step={(delta) => setMinutes(pad((+minutes + delta + 60) % 60))} />
            {hour12 && (
              <SegmentedControl legend={t("pickerPeriod")} options={periods} value={period} onChange={setPeriod}
                className="mt-5 [&>div]:grid-cols-1 [&>div]:flex-col" />
            )}
          </div>
          <div className="grid grid-cols-4 gap-1">
            {["00", "15", "30", "45"].map((minute) => (
              <Button key={minute} size="sm" variant="ghost" aria-pressed={minutes === minute}
                className="px-1 tabular-nums aria-pressed:bg-accent-soft aria-pressed:font-bold aria-pressed:text-accent"
                onClick={() => setMinutes(minute)}>
                {minute} min
              </Button>
            ))}
          </div>
        </div>
      )}
      {!valid && <p role="alert" className="text-sm text-danger">{t(hour12 ? "pickerInvalid12" : "pickerInvalid")}</p>}
      {past && <p role="alert" className="text-sm text-danger">{t("pickerPast")}</p>}
      <div className="flex justify-end gap-2 border-t border-rule pt-3">
        {value && <Button variant="ghost" className="mr-auto" onClick={() => apply("")}>{t("pickerClear")}</Button>}
        <Button disabled={!valid || past} onClick={confirm}>{t("pickerApply")}</Button>
      </div>
    </div>
  );
}

function TimePart({ label, value, change, step }: {
  label: string; value: string; change: (value: string) => void; step: (delta: number) => void;
}) {
  return (
    <div className="flex flex-col items-center">
      <span aria-hidden className="text-xs font-medium text-muted">{label}</span>
      <Button variant="ghost" size="icon" aria-label={`+1 ${label}`} onClick={() => step(1)}>
        <ChevronUp aria-hidden size={18} />
      </Button>
      <input
        aria-label={label}
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        value={value}
        onFocus={(event) => event.target.select()}
        onBlur={() => { if (value) change(pad(+value)); }}
        onChange={(event) => {
          if (/^\d{0,2}$/.test(event.target.value)) change(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault();
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            step(event.key === "ArrowUp" ? 1 : -1);
          }
        }}
        className={cn(fieldClasses, "h-14 w-18 px-1 text-center text-3xl font-semibold tabular-nums")}
      />
      <Button variant="ghost" size="icon" aria-label={`−1 ${label}`} onClick={() => step(-1)}>
        <ChevronDown aria-hidden size={18} />
      </Button>
    </div>
  );
}

const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

function Calendar({ day, select: onSelect, min }: { day: Date; select: (date: Date) => void; min?: Date }) {
  const { lang, t } = useLanguage();
  const [view, setView] = useState<"days" | "months" | "years">("days");
  const [firstYear, setFirstYear] = useState(day.getFullYear());
  const days = monthGrid(day);
  const today = new Date();
  const full = new Intl.DateTimeFormat(lang, { dateStyle: "full" });
  const weekday = new Intl.DateTimeFormat(lang, { weekday: "short" });
  const focusDay = useRef(false);
  const minKey = min ? formatDateKey(min) : "";
  /** Los saltos a un día anterior al mínimo se quedan en el mínimo. */
  function select(date: Date) {
    onSelect(min && formatDateKey(date) < minKey ? min : date);
  }
  function moveMonth(offset: number) {
    const first = addMonths(day, offset);
    const last = addDays(addMonths(first, 1), -1);
    select(addDays(first, Math.min(day.getDate(), last.getDate()) - 1));
  }
  function navigate(direction: number) {
    if (view === "years") setFirstYear(firstYear + direction * 12);
    else moveMonth(direction * (view === "months" ? 12 : 1));
  }
  const year = day.getFullYear();
  const headings = {
    days: {
      title: day.toLocaleDateString(lang, { dateStyle: "long" }),
      prev: "calViewPrevMonth", next: "calViewNextMonth",
    },
    months: { title: String(year), prev: "pickerPrevYear", next: "pickerNextYear" },
    years: { title: `${firstYear} – ${firstYear + 11}`, prev: "pickerPrevYears", next: "pickerNextYears" },
  };
  const heading = headings[view];
  const atStart = min !== undefined && (
    view === "years" ? firstYear <= min.getFullYear()
      : view === "months" ? year <= min.getFullYear()
        : formatDateKey(day).slice(0, 7) <= minKey.slice(0, 7)
  );
  function switchView() {
    if (view === "months") setFirstYear(year - year % 12);
    setView(view === "months" ? "years" : view === "years" ? "days" : "months");
  }
  return (
    <div>
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" aria-label={t(heading.prev)} disabled={atStart} onClick={() => navigate(-1)}>
          <ChevronLeft aria-hidden size={18} />
        </Button>
        <Button variant="ghost" className="gap-1 px-1 text-sm font-semibold" onClick={switchView}>
          <span aria-live="polite">{heading.title}</span>
          <ChevronDown aria-hidden size={15} className={cn("shrink-0 text-accent", view === "years" && "rotate-180")} />
        </Button>
        <Button variant="ghost" size="icon" aria-label={t(heading.next)} onClick={() => navigate(1)}>
          <ChevronRight aria-hidden size={18} />
        </Button>
      </div>
      {view !== "days" && (
        <div className="grid grid-cols-3 gap-1 py-2">
          {Array.from({ length: 12 }, (_, index) => {
            const isYear = view === "years";
            const offset = isYear ? (firstYear + index - year) * 12 : index - day.getMonth();
            const month = new Date(year, index, 1);
            const ended = min !== undefined && (
              isYear ? firstYear + index < min.getFullYear() : formatDateKey(month).slice(0, 7) < minKey.slice(0, 7)
            );
            return (
              <Button key={index} variant={offset === 0 ? "primary" : "ghost"}
                aria-pressed={offset === 0}
                disabled={ended}
                aria-label={isYear ? undefined : month.toLocaleDateString(lang, { month: "long" })}
                className="min-h-14 px-1 capitalize tabular-nums"
                onClick={() => {
                  moveMonth(offset);
                  setView(isYear ? "months" : "days");
                }}>
                {isYear ? firstYear + index : month.toLocaleDateString(lang, { month: "short" })}
              </Button>
            );
          })}
        </div>
      )}
      {view === "days" && <div className="grid grid-cols-7 text-center text-sm tabular-nums">
        {days.slice(0, 7).map((d) => (
          <span aria-hidden key={d.getDay()} className="py-2 text-xs text-muted">{weekday.format(d)}</span>
        ))}
        {days.map((d) => {
          const key = formatDateKey(d);
          const current = key === formatDateKey(today);
          const selected = key === formatDateKey(day);
          return (
            <button
              key={key}
              type="button"
              aria-label={full.format(d)}
              aria-current={current ? "date" : undefined}
              aria-pressed={selected}
              disabled={key < minKey}
              tabIndex={selected ? 0 : -1}
              ref={(node) => {
                if (node && selected && focusDay.current) {
                  focusDay.current = false;
                  node.focus();
                }
              }}
              onClick={() => select(d)}
              onKeyDown={(event) => {
                const offset = offsets[event.key];
                if (!offset) return;
                event.preventDefault();
                focusDay.current = true;
                select(addDays(d, offset));
              }}
              className={cn(
                "min-h-10 rounded-full disabled:cursor-not-allowed disabled:line-through disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-accent",
                d.getMonth() !== day.getMonth() && "text-muted",
                selected ? "bg-accent font-bold text-on-accent" : "enabled:hover:bg-muted-soft",
                current && !selected && "agenda-today",
              )}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>}
    </div>
  );
}
