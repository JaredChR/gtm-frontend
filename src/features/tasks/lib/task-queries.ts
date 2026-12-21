import type { QueryClient } from "@tanstack/react-query";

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

/** Invalida todas las consultas cuyo contenido depende de las tareas. */
export function invalidateTaskViews(queryClient: QueryClient) {
  return queryClient.invalidateQueries({
    predicate: (query) => TASK_VIEW_ROOTS.includes(String(query.queryKey[0])),
  });
}
