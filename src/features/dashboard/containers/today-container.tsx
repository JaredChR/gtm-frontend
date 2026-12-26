"use client";

import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { routes } from "@/config/routes";
import { useNewTask } from "@/features/app-shell/containers/new-task-provider";
import { addDays, formatDateKey } from "@/features/calendar/lib/calendar-dates";
import { calendarService } from "@/features/calendar/lib/calendar-service";
import { moveDueDateToDay } from "@/features/tasks/lib/due-date";
import { invalidateTaskViews, taskKeys } from "@/features/tasks/lib/task-queries";
import { taskService, type TaskPage } from "@/features/tasks/lib/task-service";
import { formatDate, formatLocalDateTime, formatLocalTime, localDayBoundsUtc } from "@/lib/date-time";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { useNow } from "@/lib/use-now";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { InlineAlert } from "@/shared/ui/alert";
import { Skeleton } from "@/shared/ui/feedback";
import type { Task, TaskStatus } from "@/types/task";
import { AgendaRow } from "../components/agenda-row";
import { MiniMonth } from "../components/mini-month";
import { QuickCapture } from "../components/quick-capture";
import { StatsPanel, UpcomingPanel } from "../components/side-panels";
import { TodayHeader } from "../components/today-header";
import { PaperPlane } from "@/shared/brand/sketches";
import { buildTodayModel, todayRange } from "../lib/today-model";
import { RemindersPanel } from "./reminders-panel";

const OVERDUE_LIMIT = 10;
/** Completar y mover comparten clave: ambas bloquean la tarea que guardan. */
const SAVE_KEY = ["hoy", "guardar"] as const;

export function TodayContainer() {
  const now = useNow();
  return now ? <TodayView now={now} /> : <TodaySkeleton />;
}

function TodayView({ now }: { now: Date }) {
  const { t, tf, locale } = useLanguage();
  const { session } = useAuth();
  const { announceCreated } = useNewTask();
  const queryClient = useQueryClient();
  const todayKey = formatDateKey(now);
  // El rango solo cambia con el día, no con cada minuto.
  const range = useMemo(() => {
    const [year, month, day] = todayKey.split("-").map(Number);
    return todayRange(new Date(year, month - 1, day));
  }, [todayKey]);
  const rangeKey = taskKeys.range(range.desde, range.hasta);
  const overdueKey = taskKeys.today("vencidas", todayKey);

  const rangeQuery = useQuery({
    queryKey: rangeKey,
    queryFn: () => calendarService.listRange(range.desde, range.hasta),
  });
  const overdueQuery = useQuery({
    queryKey: overdueKey,
    queryFn: () =>
      taskService.listPage({
        estado: "PENDIENTE",
        hasta: localDayBoundsUtc(addDays(now, -1), true),
        sortBy: "fechaVencimiento",
        direction: "ASC",
        size: OVERDUE_LIMIT,
      }),
  });
  const statsQuery = useQuery({ queryKey: taskKeys.stats(), queryFn: () => taskService.getStats() });

  const model = useMemo(() => buildTodayModel(rangeQuery.data ?? [], now), [rangeQuery.data, now]);
  const tasksById = useMemo(
    () => new Map((rangeQuery.data ?? []).map((task) => [task.id, task])),
    [rangeQuery.data],
  );
  const toggleMutation = useMutation({
    mutationKey: SAVE_KEY,
    mutationFn: ({ task, estado }: { task: Task; estado: TaskStatus }) =>
      taskService.update(task.id, { estado, version: task.version }),
    // Respuesta inmediata: se refleja el cambio y se revierte si la API falla.
    onMutate: async ({ task, estado }) => {
      await queryClient.cancelQueries({ queryKey: rangeKey });
      await queryClient.cancelQueries({ queryKey: overdueKey });
      const previousRange = queryClient.getQueryData<Task[]>(rangeKey);
      const previousOverdue = queryClient.getQueryData<TaskPage>(overdueKey);
      queryClient.setQueryData<Task[]>(rangeKey, (tasks) =>
        tasks?.map((item) => (item.id === task.id ? { ...item, status: estado } : item)),
      );
      queryClient.setQueryData<TaskPage>(overdueKey, (page) =>
        page ? { ...page, items: page.items.filter((item) => item.id !== task.id) } : page,
      );
      return { previousRange, previousOverdue };
    },
    onError: (_error, _vars, context) => {
      queryClient.setQueryData(rangeKey, context?.previousRange);
      queryClient.setQueryData(overdueKey, context?.previousOverdue);
    },
    onSettled: (updated) => invalidateTaskViews(queryClient, updated),
  });

  const moveMutation = useMutation({
    mutationKey: SAVE_KEY,
    mutationFn: ({ task }: { task: Task }) =>
      taskService.update(task.id, {
        fechaVencimiento: moveDueDateToDay(task.dueDate, now),
        version: task.version,
      }),
    onSettled: (updated) => invalidateTaskViews(queryClient, updated),
  });

  const toggle = (task: Task) =>
    toggleMutation.mutate({ task, estado: task.status === "COMPLETADA" ? "PENDIENTE" : "COMPLETADA" });
  const savingIds = useMutationState({
    filters: { mutationKey: SAVE_KEY, status: "pending" },
    select: (mutation) => (mutation.state.variables as { task: Task } | undefined)?.task.id,
  });
  const overdue = overdueQuery.data?.items ?? [];
  const overdueTotal = overdueQuery.data?.totalElements ?? 0;
  const nowLabel = formatDate(now, locale, { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="space-y-8">
      <TodayHeader now={now} name={session.user?.displayName} done={model.completed.length} total={model.total} />

      <QuickCapture
        now={now}
        onCreated={async (task) => {
          announceCreated(task);
          await invalidateTaskViews(queryClient);
        }}
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-8">
          {toggleMutation.isError && <InlineAlert tone="danger">{apiErrorMessage(toggleMutation.error, t, "taskToggleError")}</InlineAlert>}
          {moveMutation.isError && <InlineAlert tone="danger">{apiErrorMessage(moveMutation.error, t, "todayMoveError")}</InlineAlert>}
          {overdueQuery.isError && (
            <InlineAlert
              tone="danger"
              action={
                <Button variant="outline" size="sm" disabled={overdueQuery.isFetching} onClick={() => overdueQuery.refetch()}>
                  {t("todayRetry")}
                </Button>
              }
            >
              {t("todayOverdueError")}
            </InlineAlert>
          )}
          {overdue.length > 0 ? (
            <section aria-labelledby="hoy-vencidas" className="rounded-xl border border-danger/30 bg-danger-soft/50 p-3 sm:p-5">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <div>
                  <h2 id="hoy-vencidas" className="font-semibold text-danger">
                    {t("todayOverdueTitle")} <span className="tabular-nums">({overdueTotal})</span>
                  </h2>
                  <p className="text-sm text-muted">{t("todayOverdueDescription")}</p>
                </div>
                {overdueTotal > overdue.length ? (
                  <Link href={routes.protected.tasks} className="text-sm font-medium text-accent-strong hover:underline">
                    {tf("todayOverdueMore", { count: overdueTotal })}
                  </Link>
                ) : null}
              </div>
              <ul>
                {overdue.map((task) => (
                  <AgendaRow
                    key={task.id}
                    task={task}
                    tone="overdue"
                    when={formatLocalDateTime(task.dueDate, locale, { day: "numeric", month: "short" }).replace(".", "")}
                    whenDateTime={task.dueDate}
                    busy={savingIds.includes(task.id)}
                    onToggle={toggle}
                    action={
                      <Button
                        variant="ghost"
                        disabled={savingIds.includes(task.id)}
                        onClick={() => moveMutation.mutate({ task })}
                        aria-label={tf("todayMoveToTodayLabel", { title: task.title })}
                        className="min-w-11 px-2 text-accent-strong sm:px-3"
                      >
                        <ArrowRight className="h-4 w-4" aria-hidden />
                        <span className="hidden sm:inline">{t("todayMoveToToday")}</span>
                      </Button>
                    }
                  />
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="hoy-agenda">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-2">
              <h2 id="hoy-agenda" className="text-xl font-semibold tracking-tight">
                {t("todayAgendaTitle")}
              </h2>
              <Link href={routes.protected.calendar} className="text-sm font-medium text-accent-strong hover:underline">
                {t("todayCalendarOpen")}
              </Link>
            </div>
            {rangeQuery.isError ? (
              <div role="alert" className="mb-3 space-y-3 rounded-xl border border-border p-4">
                <p className="text-sm text-danger">{t("todayLoadError")}</p>
                <Button variant="outline" size="sm" onClick={() => rangeQuery.refetch()}>
                  {t("todayRetry")}
                </Button>
              </div>
            ) : null}
            {/* Una recarga fallida no oculta la agenda ya cargada. */}
            {rangeQuery.isPending ? (
              <AgendaSkeleton />
            ) : !rangeQuery.data ? null : model.pending.length === 0 ? (
              <div className="flex items-center gap-4 py-6 sm:gap-6">
                <PaperPlane className="w-16 shrink-0 sm:w-28" />
                <div>
                  <p className="font-semibold">{model.completed.length > 0 ? t("todayAllDone") : t("todayAgendaEmpty")}</p>
                  <p className="mt-1 text-sm text-muted">{t("todayAgendaEmptyHint")}</p>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-rule">
                {model.pending.map((task, index) => (
                  <FragmentWithNow key={task.id} show={index === model.nowIndex} label={nowLabel}>
                    <AgendaRow
                      task={task}
                      when={formatLocalTime(task.dueDate, locale)}
                      whenDateTime={task.dueDate}
                      busy={savingIds.includes(task.id)}
                      onToggle={toggle}
                    />
                  </FragmentWithNow>
                ))}
                {model.nowIndex === model.pending.length ? <NowMarker label={nowLabel} /> : null}
              </ul>
            )}
          </section>

          {model.completed.length > 0 ? (
            <details className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg text-sm font-medium text-muted hover:text-foreground [&::-webkit-details-marker]:hidden">
                <ArrowRight className="h-4 w-4 transition-transform group-open:rotate-90" aria-hidden />
                {tf("todayCompletedTitle", { count: model.completed.length })}
              </summary>
              <ul className="mt-1">
                {model.completed.map((task) => (
                  <AgendaRow
                    key={task.id}
                    task={task}
                    when={formatLocalTime(task.dueDate, locale)}
                    whenDateTime={task.dueDate}
                    busy={savingIds.includes(task.id)}
                    onToggle={toggle}
                  />
                ))}
              </ul>
            </details>
          ) : null}
        </div>

        <aside className="min-w-0 space-y-8" aria-label={t("todayUpcomingTitle")}>
          <MiniMonth now={now} gridDays={range.gridDays} pendingByDay={model.pendingByDay} />
          {rangeQuery.isSuccess ? <UpcomingPanel now={now} days={model.upcoming} /> : null}
          <RemindersPanel now={now} tasksById={tasksById} />
          <StatsPanel stats={statsQuery.data} />
        </aside>
      </div>
    </div>
  );
}

function NowMarker({ label }: { label: string }) {
  const { t } = useLanguage();
  return (
    <li className="grid grid-cols-[4.25rem_minmax(0,1fr)] items-center gap-x-3 py-1">
      <span className="text-right text-xs font-semibold whitespace-nowrap tabular-nums text-accent-strong">{label}</span>
      <span className="relative flex items-center">
        <span aria-hidden className="absolute -left-[5px] h-[9px] w-[9px] rounded-full bg-accent" />
        <span aria-hidden className="h-px flex-1 bg-accent/60" />
        <span className="ml-2 text-xs font-medium text-accent-strong">{t("todayNow")}</span>
      </span>
    </li>
  );
}

function FragmentWithNow({ show, label, children }: { show: boolean; label: string; children: React.ReactNode }) {
  return (
    <>
      {show ? <NowMarker label={label} /> : null}
      {children}
    </>
  );
}

function AgendaSkeleton() {
  return (
    <div className="space-y-4 py-2" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="grid grid-cols-[4.25rem_1fr] gap-3">
          <Skeleton className="ml-auto h-4 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function TodaySkeleton() {
  return (
    <div className="space-y-8" aria-busy="true">
      <div className="flex items-center gap-4">
        <Skeleton className="h-[4.5rem] w-16 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-56" />
        </div>
      </div>
      <Skeleton className="h-14 w-full rounded-xl" />
      <AgendaSkeleton />
    </div>
  );
}
