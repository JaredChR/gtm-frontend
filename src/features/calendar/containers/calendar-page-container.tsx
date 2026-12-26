"use client";

import {
  keepPreviousData,
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useNewTask } from "@/features/app-shell/containers/new-task-provider";
import { invalidateTaskViews, taskKeys } from "@/features/tasks/lib/task-queries";
import { taskService } from "@/features/tasks/lib/task-service";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { useNow } from "@/lib/use-now";
import { useLanguage } from "@/providers/language-provider";
import { PageHeader } from "@/shared/layout/page-header";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import type { Task, TaskStatus } from "@/types/task";
import { CalendarMonthSkeleton, CalendarMonthView } from "../components/calendar-month-view";
import { CalendarToolbar } from "../components/calendar-toolbar";
import { CalendarWeekSkeleton, CalendarWeekView } from "../components/calendar-week-view";
import { DayAgenda } from "../components/day-agenda";
import { formatDateKey, parseDateKey, toApiDateTime } from "../lib/calendar-dates";
import {
  createCalendarState,
  goToToday,
  indexTasksByDay,
  periodTitle,
  selectDay,
  shiftPeriod,
  switchMode,
  visibleDays,
  type CalendarMode,
  type CalendarState,
} from "../lib/calendar-model";
import { calendarService } from "../lib/calendar-service";
import { countLabel } from "../lib/day-format";

const PERIOD_HEADING = "cal-periodo";
const DAY_HEADING = "cal-dia";
const TOGGLE_KEY = ["calendario", "completar"] as const;

interface ToggleVariables {
  task: Task;
  estado: TaskStatus;
}

/**
 * Frescura de un periodo en caché (igual que el valor global de la app). Evita
 * que la precarga y la consulta del periodo visible repitan peticiones al
 * navegar; las mutaciones invalidan igualmente con `invalidateTaskViews`.
 */
const PERIOD_STALE_MS = 30_000;

/** Límites UTC y consulta de un periodo (ADR-0003: días locales → UTC). */
function periodQuery(state: CalendarState) {
  const days = visibleDays(state);
  const desde = toApiDateTime(days[0]);
  const hasta = toApiDateTime(days[days.length - 1], true);
  return {
    queryKey: taskKeys.range(desde, hasta),
    queryFn: () => calendarService.listRange(desde, hasta),
    staleTime: PERIOD_STALE_MS,
  };
}

function withStatusOverrides(tasks: Task[], overrides: ReadonlyMap<string, TaskStatus>): Task[] {
  if (!overrides.size) return tasks;
  return tasks.map((task) => {
    const status = overrides.get(task.id);
    return status ? { ...task, status } : task;
  });
}

export function CalendarPageContainer() {
  const { t } = useLanguage();
  // La fecha del navegador solo existe tras hidratar (la zona del servidor puede diferir).
  const now = useNow();
  return (
    <div className="space-y-6">
      <PageHeader page="calendar" title={t("calViewTitle")} description={t("calViewDescription")} />
      {now ? <CalendarScreen now={now} /> : <CalendarLoading />}
    </div>
  );
}

function CalendarLoading({ mode = "month" }: { mode?: CalendarMode }) {
  const { t } = useLanguage();
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        {t("calViewLoading")}
      </p>
      {mode === "month" ? <CalendarMonthSkeleton /> : <CalendarWeekSkeleton />}
    </div>
  );
}

function CalendarScreen({ now }: { now: Date }) {
  const { t, tf, locale } = useLanguage();
  const { openNewTask } = useNewTask();
  const queryClient = useQueryClient();
  const [state, setState] = useState(() => createCalendarState(now));

  const todayKey = formatDateKey(now);
  const currentYear = now.getFullYear();
  const days = visibleDays(state);

  const rangeQuery = useQuery({
    ...periodQuery(state),
    // Al cambiar de periodo se mantiene la cuadrícula (sin saltos ni pérdida de foco).
    placeholderData: keepPreviousData,
  });

  // Precarga del periodo anterior y del siguiente para navegar al instante.
  // Solo cuando el periodo visible ya cargó de verdad (no con datos
  // provisionales ni con error) y una vez por periodo: depende del periodo
  // (vista + inicio), no de los datos, y `staleTime` evita repetir periodos
  // recién pedidos.
  const periodLoaded = rangeQuery.isSuccess && !rangeQuery.isPlaceholderData;
  const { mode, anchor } = state;
  useEffect(() => {
    if (!periodLoaded) return;
    // El rango solo depende de la vista y del inicio del periodo.
    const current: CalendarState = { mode, anchor, selected: anchor };
    for (const direction of [-1, 1] as const) {
      void queryClient.prefetchQuery(periodQuery(shiftPeriod(current, direction, parseDateKey(anchor))));
    }
  }, [periodLoaded, mode, anchor, queryClient]);
  const toggleMutation = useMutation({
    mutationKey: TOGGLE_KEY,
    mutationFn: ({ task, estado }: ToggleVariables) =>
      taskService.update(task.id, { estado, version: task.version }),
    // La mutación sigue pendiente hasta que las vistas se recargan: así el
    // estado optimista no parpadea al terminar.
    onSettled: (updated) => invalidateTaskViews(queryClient, updated),
  });
  // Respuesta inmediata desde la interfaz (no desde la caché): funciona también
  // con los datos provisionales de otro periodo y se revierte sola si la API
  // falla. Admite varias tareas pendientes a la vez.
  const pendingToggles = useMutationState({
    filters: { mutationKey: TOGGLE_KEY, status: "pending" },
    select: (mutation) => mutation.state.variables as ToggleVariables | undefined,
  });
  const pendingStatus = useMemo(
    () => new Map(pendingToggles.flatMap((vars) => (vars ? [[vars.task.id, vars.estado] as const] : []))),
    [pendingToggles],
  );
  const busyIds = useMemo(() => new Set(pendingStatus.keys()), [pendingStatus]);
  const tasksByDay = useMemo(
    () => indexTasksByDay(withStatusOverrides(rangeQuery.data ?? [], pendingStatus)),
    [rangeQuery.data, pendingStatus],
  );
  const toggle = (task: Task) =>
    toggleMutation.mutate({ task, estado: task.status === "COMPLETADA" ? "PENDIENTE" : "COMPLETADA" });

  // Periodo anunciado a lectores de pantalla tras usar ‹ › / Hoy / Mes·Semana.
  // El título no es una región viva: con el teclado en la cuadrícula el foco
  // pasa a un día cuyo nombre ya incluye la fecha, y anunciar también el
  // título lo duplicaría. Con los botones el foco no se mueve, así que el
  // cambio solo se oye si se anuncia aquí.
  const [announcement, setAnnouncement] = useState("");

  // Al cambiar de periodo, el aviso de un fallo anterior deja de ser relevante.
  const changePeriod = (update: (current: CalendarState) => CalendarState) => {
    if (toggleMutation.isError) toggleMutation.reset();
    const next = update(state);
    setState(next);
    setAnnouncement(periodTitle(next, locale));
  };

  const title = periodTitle(state, locale);
  const anchorMonth = parseDateKey(state.anchor).getMonth();
  const periodCount = days
    .filter((day) => state.mode === "week" || day.getMonth() === anchorMonth)
    .reduce((sum, day) => sum + (tasksByDay.get(formatDateKey(day))?.length ?? 0), 0);
  const summary =
    rangeQuery.isSuccess && !rangeQuery.isPlaceholderData
      ? countLabel(periodCount, { none: "calViewCountNone", one: "calViewCountOne", many: "calViewCountMany" }, t, tf)
      : undefined;

  const isMonth = state.mode === "month";
  const hasData = rangeQuery.data !== undefined;
  const selectedTasks = tasksByDay.get(state.selected) ?? [];

  return (
    <div className="space-y-8">
      <section aria-labelledby={PERIOD_HEADING} className="space-y-4">
        <CalendarToolbar
          headingId={PERIOD_HEADING}
          title={title}
          summary={summary}
          mode={state.mode}
          onPrevious={() => changePeriod((current) => shiftPeriod(current, -1, now))}
          onNext={() => changePeriod((current) => shiftPeriod(current, 1, now))}
          onToday={() => changePeriod((current) => goToToday(current, now))}
          onModeChange={(nextMode) => changePeriod((current) => switchMode(current, nextMode))}
        />
        <p role="status" id="cal-anuncio" className="sr-only">
          {announcement}
        </p>

        {toggleMutation.isError ? (
          <InlineAlert tone="danger">{apiErrorMessage(toggleMutation.error, t, "calViewToggleError")}</InlineAlert>
        ) : null}

        {rangeQuery.isError ? (
          <InlineAlert
            tone="danger"
            title={t("calViewLoadErrorTitle")}
            action={
              <Button
                variant="outline"
                onClick={() => rangeQuery.refetch()}
                disabled={rangeQuery.isFetching}
                aria-busy={rangeQuery.isFetching || undefined}
              >
                {t(rangeQuery.isFetching ? "calViewRetrying" : "calViewRetry")}
              </Button>
            }
          >
            {t("calViewLoadErrorHint")}
          </InlineAlert>
        ) : null}

        {/* Si falla una recarga se conservan los datos ya cargados bajo el aviso. */}
        {!hasData ? (
          rangeQuery.isError ? null : (
            <CalendarLoading mode={state.mode} />
          )
        ) : isMonth ? (
          <CalendarMonthView
            days={days}
            anchor={state.anchor}
            todayKey={todayKey}
            selectedKey={state.selected}
            tasksByDay={tasksByDay}
            labelledBy={PERIOD_HEADING}
            busy={rangeQuery.isPlaceholderData}
            onAdd={(key) => openNewTask(key)}
            onSelect={(key) => {
              // El foco (y su nombre con la fecha) ya informa del cambio; se
              // vacía el anuncio para que el próximo con los botones se oiga
              // aunque repita el texto anterior.
              setAnnouncement("");
              setState((current) => selectDay(current, key));
            }}
          />
        ) : (
          <CalendarWeekView
            days={days}
            todayKey={todayKey}
            currentYear={currentYear}
            tasksByDay={tasksByDay}
            busyIds={busyIds}
            busy={rangeQuery.isPlaceholderData}
            onToggle={toggle}
            onAdd={(key) => openNewTask(key)}
          />
        )}
      </section>

      {isMonth && hasData ? (
        <DayAgenda
          headingId={DAY_HEADING}
          day={parseDateKey(state.selected)}
          isToday={state.selected === todayKey}
          currentYear={currentYear}
          tasks={selectedTasks}
          loading={rangeQuery.isPlaceholderData}
          busyIds={busyIds}
          onToggle={toggle}
          onAdd={() => openNewTask(state.selected)}
        />
      ) : null}
    </div>
  );
}
