import type { QueryClient } from "@tanstack/react-query";
import type { Task } from "@/types/task";

/**
 * Claves de TanStack Query para las vistas que muestran tareas.
 * Centralizarlas evita que una mutación deje desactualizado el calendario,
 * el panel «Hoy» o los recordatorios.
 */
export const taskKeys = {
  all: ["tareas"] as const,
  list: (filters: Record<string, unknown>) => ["tareas", filters] as const,
  stats: () => ["tareas", "estadisticas"] as const,
  detail: (id: string) => ["tarea", id] as const,
  range: (desde: string, hasta: string) => ["calendario", desde, hasta] as const,
  upcoming: (days: number) => ["calendario", "proximos", days] as const,
  today: (part: string, dayKey: string) => ["hoy", part, dayKey] as const,
};

const TASK_VIEW_ROOTS = ["tareas", "tarea", "calendario", "hoy", "recordatorios"];

const TASK_LIST_ROOTS = ["tareas", "calendario", "hoy"];

/** Sustituye la tarea en una lista, una página (`items`) o un listado infinito (`pages`). */
function withSavedTask(data: unknown, saved: Task): unknown {
  if (Array.isArray(data)) return data.map((item: Task) => (item.id === saved.id ? { ...item, ...saved } : item));
  if (!data || typeof data !== "object") return data;
  if ("items" in data) return { ...data, items: withSavedTask(data.items, saved) };
  if ("pages" in data && Array.isArray(data.pages)) {
    return { ...data, pages: data.pages.map((page) => withSavedTask(page, saved)) };
  }
  return data;
}

/**
 * Invalida todas las consultas cuyo contenido depende de las tareas. Con
 * `saved`, las vistas que no están en pantalla reciben antes la tarea guardada:
 * al volver a ellas se muestran desde la caché mientras recargan, y una acción
 * con la versión anterior sería un conflicto con uno mismo.
 */
export function invalidateTaskViews(queryClient: QueryClient, saved?: Task) {
  if (saved?.id) {
    queryClient.setQueriesData(
      { type: "inactive", predicate: (query) => TASK_LIST_ROOTS.includes(String(query.queryKey[0])) },
      (data: unknown) => withSavedTask(data, saved),
    );
    queryClient.setQueriesData({ queryKey: taskKeys.detail(saved.id) }, (data: unknown) => data && saved);
  }
  return queryClient.invalidateQueries({
    predicate: (query) => TASK_VIEW_ROOTS.includes(String(query.queryKey[0])),
  });
}
