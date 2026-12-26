"use client";

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { StudyBreak } from "@/shared/brand/sketches";
import { useEffect, useMemo, useState } from "react";
import { useNewTask } from "@/features/app-shell/containers/new-task-provider";
import { labelService } from "@/features/labels/lib/label-service";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/cn";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { wallNow } from "@/lib/time-zone";
import { useLanguage } from "@/providers/language-provider";
import { PageHeader } from "@/shared/layout/page-header";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { EmptyState, Skeleton } from "@/shared/ui/feedback";
import { Input, Select } from "@/shared/ui/input";
import { SegmentedControl } from "@/shared/ui/segmented";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";
import { TaskRow } from "../components/task-row";
import { groupTasksByDue, type TaskGroupKey } from "../lib/task-groups";
import { invalidateTaskViews, taskKeys } from "../lib/task-queries";
import { taskService } from "../lib/task-service";

type StatusView = "pending" | "done" | "cancelled" | "all";

const STATUS_FILTER: Record<StatusView, TaskStatus | undefined> = {
  pending: "PENDIENTE",
  done: "COMPLETADA",
  cancelled: "CANCELADA",
  all: undefined,
};

const GROUP_TITLE: Record<TaskGroupKey, string> = {
  overdue: "taskGroupOverdue",
  today: "taskGroupToday",
  tomorrow: "taskGroupTomorrow",
  week: "taskGroupWeek",
  later: "taskGroupLater",
  nodate: "taskGroupNoDate",
  done: "taskGroupDone",
};

interface Notice {
  message: string;
  undo?: () => void;
}

interface TaskListContainerProps {
  /** Búsqueda inicial (p. ej. desde la barra superior: `/tareas?q=`). */
  initialSearch?: string;
  /** Materia activa (`/tareas?etiqueta=`); la URL es la fuente de verdad. */
  etiquetaId?: string;
  /** Pide cambiar la materia en la URL (`undefined` la quita). */
  onEtiquetaChange?: (id: string | undefined) => void;
}

export function TaskListContainer({
  initialSearch = "",
  etiquetaId,
  onEtiquetaChange,
}: TaskListContainerProps = {}) {
  const { t, tf } = useLanguage();
  const queryClient = useQueryClient();
  const { openNewTask } = useNewTask();
  // Minuto actual (estable entre renders); los datos se cargan en cliente.
  const nowMinute = useNow()?.getTime();

  const [search, setSearch] = useState(initialSearch);
  // Espera a que se deje de escribir: una petición por búsqueda, no por tecla.
  const deferredSearch = useDebouncedValue(search.trim(), 300);
  const [status, setStatus] = useState<StatusView>("pending");
  const [priority, setPriority] = useState<TaskPriority | "">("");
  const [toDelete, setToDelete] = useState<Task | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  // Estados que se muestran ya mientras la API confirma el cambio.
  const [optimistic, setOptimistic] = useState<Record<string, TaskStatus>>({});
  // El aviso con «Deshacer» no se cierra mientras se interactúa con él (WCAG 2.2.1).
  const [pausedNotice, setPausedNotice] = useState<Notice | null>(null);
  const noticePaused = notice !== null && pausedNotice === notice;

  const narrowed = Boolean(deferredSearch || priority || etiquetaId);
  const filtersActive = narrowed || status !== "pending";

  useEffect(() => {
    if (!notice || noticePaused) return;
    const timer = window.setTimeout(() => setNotice(null), 8000);
    return () => window.clearTimeout(timer);
  }, [notice, noticePaused]);

  const labelsQuery = useQuery({
    queryKey: ["etiquetas"],
    queryFn: () => labelService.list(),
  });
  const statsQuery = useQuery({
    queryKey: taskKeys.stats(),
    queryFn: () => taskService.getStats(),
  });

  const filters = {
    search: deferredSearch || undefined,
    estado: STATUS_FILTER[status],
    prioridad: priority || undefined,
    etiquetaId: etiquetaId || undefined,
    // Orden de agenda en el servidor para que la paginación no salte fechas:
    // lo pendiente por entrega más próxima; lo terminado, lo más reciente.
    sortBy: "fechaVencimiento" as const,
    direction: status === "pending" || status === "all" ? ("ASC" as const) : ("DESC" as const),
  };
  const tasksQuery = useInfiniteQuery({
    queryKey: taskKeys.list({ ...filters, vista: "agenda" }),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      taskService.listPage({ ...filters, page: pageParam }),
    getNextPageParam: (last, _, page) => (last.last ? undefined : page + 1),
    // Al cambiar de filtro se conserva el listado anterior en lugar del esqueleto.
    placeholderData: keepPreviousData,
  });

  const groups = useMemo(
    () =>
      groupTasksByDue(
        tasksQuery.data?.pages.flatMap((page) => page.items) ?? [],
        nowMinute ? new Date(nowMinute) : wallNow(),
      ),
    [tasksQuery.data, nowMinute],
  );

  const errorMessage = (error: unknown, fallback: string) =>
    apiErrorMessage(error, t, fallback);

  const statusMutation = useMutation({
    mutationFn: ({
      task,
      estado,
    }: {
      task: Task;
      estado: TaskStatus;
      undoable: boolean;
    }) => taskService.update(task.id, { estado, version: task.version }),
    onMutate: ({ task, estado }) => {
      setActionError(null);
      setOptimistic((current) => ({ ...current, [task.id]: estado }));
    },
    onSettled: (_result, _error, { task }) =>
      setOptimistic((current) => {
        const rest = { ...current };
        delete rest[task.id];
        return rest;
      }),
    onSuccess: async (updated, { task, estado, undoable }) => {
      await invalidateTaskViews(queryClient, updated);
      if (!undoable) return setNotice(null);
      const completed = estado === "COMPLETADA";
      setNotice({
        message: tf(completed ? "taskCompletedNotice" : "taskReopenedNotice", {
          title: task.title,
        }),
        undo: () => {
          // Un segundo clic enviaría una versión ya superada.
          setNotice(null);
          statusMutation.mutate({
            // Guardar incrementó la versión: la leída antes ya no vale.
            task: { ...task, version: updated.version },
            estado: task.status,
            undoable: false,
          });
        },
      });
    },
    onError: async (error) => {
      setActionError(errorMessage(error, "taskToggleError"));
      // Si cambió en otra sesión, el siguiente intento necesita la versión vigente.
      await invalidateTaskViews(queryClient);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (task: Task) => taskService.remove(task.id),
    onMutate: () => setActionError(null),
    onSuccess: async (_result, task) => {
      setToDelete(null);
      setNotice({ message: tf("taskDeletedNotice", { title: task.title }) });
      await invalidateTaskViews(queryClient);
    },
    onError: (error) => {
      setToDelete(null);
      setActionError(errorMessage(error, "taskDeleteError"));
    },
  });

  const toggle = (task: Task) =>
    statusMutation.mutate({
      task,
      estado: task.status === "COMPLETADA" ? "PENDIENTE" : "COMPLETADA",
      undoable: true,
    });

  const clearFilters = () => {
    setSearch("");
    setPriority("");
    setStatus("pending");
    if (etiquetaId) onEtiquetaChange?.(undefined);
  };

  const stats = statsQuery.data;
  const statusOptions = [
    {
      value: "pending" as const,
      label: t("taskShowPending"),
      count: narrowed ? undefined : stats?.pendientes,
    },
    {
      value: "done" as const,
      label: t("taskShowDone"),
      count: narrowed ? undefined : stats?.completadas,
    },
    {
      value: "cancelled" as const,
      label: t("taskShowCancelled"),
      count: narrowed ? undefined : stats?.canceladas,
    },
    {
      value: "all" as const,
      label: t("taskShowAll"),
      count: narrowed ? undefined : stats?.total,
    },
  ];
  const busy = deleteMutation.isPending;
  const emptyKey = narrowed
    ? "taskEmptyFiltered"
    : status === "done"
      ? "taskEmptyDone"
      : status === "cancelled"
        ? "taskEmptyCancelled"
        : "taskEmptyPending";

  return (
    <div className="space-y-6">
      <PageHeader
        page="tasks"
        title={t("taskListTitle")}
        description={
          stats && stats.pendientes === 1
            ? t("taskListLeadOne")
            : stats && stats.pendientes > 0
              ? tf("taskListLeadCount", { count: stats.pendientes })
              : t("taskListLead")
        }
      />

      <div className="space-y-3">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <SegmentedControl
            legend={t("taskShowLegend")}
            value={status}
            onChange={setStatus}
            options={statusOptions}
          />
          <div className="relative xl:w-72">
            <label htmlFor="filtro-tareas-buscar" className="sr-only">
              {t("taskSearchLabel")}
            </label>
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle"
            />
            <Input
              id="filtro-tareas-buscar"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("taskSearchPlaceholder")}
              className="pl-9"
            />
          </div>
        </div>
        <div className="grid min-[410px]:grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <div className="min-w-0 sm:w-52">
            <label htmlFor="filtro-tareas-materia" className="sr-only">
              {t("taskQuickSubject")}
            </label>
            <Select
              id="filtro-tareas-materia"
              value={etiquetaId ?? ""}
              onChange={(event) =>
                onEtiquetaChange?.(event.target.value || undefined)
              }
            >
              <option value="">{t("taskFilterAllSubjects")}</option>
              {(labelsQuery.data ?? []).map((label) => (
                <option key={label.id} value={label.id}>
                  {label.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="min-w-0 sm:w-48">
            <label htmlFor="filtro-tareas-prioridad" className="sr-only">
              {t("taskFilterPriority")}
            </label>
            <Select
              id="filtro-tareas-prioridad"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as TaskPriority | "")
              }
            >
              <option value="">{t("taskFilterAnyPriority")}</option>
              <option value="ALTA">{t("taskPriorityHighLong")}</option>
              <option value="MEDIA">{t("taskPriorityMediumLong")}</option>
              <option value="BAJA">{t("taskPriorityLowLong")}</option>
            </Select>
          </div>
          {filtersActive ? (
            <Button
              variant="ghost"
              onClick={clearFilters}
              className="col-span-full justify-self-start text-accent-strong"
            >
              {t("taskClearFilters")}
            </Button>
          ) : null}
        </div>
      </div>

      <div
        aria-live="polite"
        className="empty:sr-only"
        onMouseEnter={() => setPausedNotice(notice)}
        onMouseLeave={() => setPausedNotice(null)}
        onFocus={() => setPausedNotice(notice)}
        onBlur={() => setPausedNotice(null)}
      >
        {notice ? (
          <InlineAlert
            tone="success"
            announce={false}
            action={
              notice.undo ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={notice.undo}
                  disabled={busy}
                  className="text-success underline underline-offset-4"
                >
                  {t("taskUndo")}
                </Button>
              ) : null
            }
          >
            {notice.message}
          </InlineAlert>
        ) : null}
      </div>
      {actionError ? (
        <InlineAlert tone="danger">{actionError}</InlineAlert>
      ) : null}

      {tasksQuery.isError && !tasksQuery.isFetchNextPageError ? (
        <InlineAlert
          tone="danger"
          title={t("taskLoadError")}
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => tasksQuery.refetch()}
            >
              {t("taskRetry")}
            </Button>
          }
        >
          {t("taskLoadErrorHint")}
        </InlineAlert>
      ) : null}
      {/* Una recarga fallida no oculta el listado ya cargado. */}
      {tasksQuery.isPending ? (
        <div className="space-y-2" aria-busy="true">
          <span className="sr-only">{t("taskLoading")}</span>
          <Skeleton className="h-4 w-24" />
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : !tasksQuery.data ? null : groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 border-y border-rule py-6 sm:flex-row sm:gap-8 sm:px-6">
          <StudyBreak className="w-28 shrink-0 sm:w-36" />
          <EmptyState
            className="items-center py-2 text-center sm:items-start sm:text-left"
            title={t(`${emptyKey}Title`)}
            description={t(`${emptyKey}Body`)}
            action={
              !narrowed && (status === "pending" || status === "all") ? (
                <Button variant="outline" onClick={() => openNewTask("")}>
                  <Plus aria-hidden className="size-4" />
                  {t("shellNewTask")}
                </Button>
              ) : null
            }
          />
        </div>
      ) : (
        <div
          className={cn("space-y-7 transition-opacity", tasksQuery.isPlaceholderData && "opacity-60")}
          aria-busy={tasksQuery.isPlaceholderData || undefined}
        >
          {groups.map((group) => (
            <section key={group.key} aria-labelledby={`grupo-${group.key}`}>
              <h2
                id={`grupo-${group.key}`}
                className={cn(
                  "flex w-fit items-baseline gap-3 rounded-t-lg px-4 py-1.5 text-sm font-semibold",
                  group.key === "overdue" ? "bg-danger-soft text-danger"
                    : group.key === "today" ? "bg-accent-soft text-accent-strong"
                    : group.key === "done" ? "bg-success-soft text-success"
                    : "bg-secondary-soft text-secondary",
                )}
              >
                {t(GROUP_TITLE[group.key])}
                <span className="text-xs font-semibold tabular-nums">
                  <span className="sr-only">(</span>
                  {group.tasks.length}
                  <span className="sr-only">)</span>
                </span>
              </h2>
              <ul
                className={cn(
                  "divide-y divide-rule rounded-lg rounded-tl-none border bg-surface",
                  group.key === "overdue"
                    ? "border-danger/30"
                    : "border-border",
                )}
              >
                {group.tasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={optimistic[task.id] ? { ...task, status: optimistic[task.id] } : task}
                    group={group.key}
                    busy={busy || task.id in optimistic}
                    onToggle={toggle}
                    onDelete={setToDelete}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {tasksQuery.isFetchNextPageError ? (
        <InlineAlert tone="danger">{t("taskLoadError")}</InlineAlert>
      ) : null}
      {tasksQuery.hasNextPage ? (
        <Button
          variant="outline"
          disabled={tasksQuery.isFetching}
          onClick={() => tasksQuery.fetchNextPage()}
        >
          {t(tasksQuery.isFetchingNextPage ? "taskLoading" : "taskLoadMore")}
        </Button>
      ) : null}
      <ConfirmDialog
        open={toDelete !== null}
        title={t("taskDeleteConfirmTitle")}
        description={
          toDelete
            ? `«${toDelete.title}». ${t("taskDeleteConfirmBody")}`
            : t("taskDeleteConfirmBody")
        }
        confirmLabel={t("taskDeleteConfirmAction")}
        cancelLabel={t("shellCancel")}
        closeLabel={t("shellClose")}
        busy={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
