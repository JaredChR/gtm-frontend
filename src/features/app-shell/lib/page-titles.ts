import { routes } from "@/config/routes";

/**
 * Clave de catálogo del título de documento de cada vista privada. Los
 * `metadata` de las páginas dan el título en español al servidor; esto lo
 * traduce en el cliente cuando la persona usa inglés (WCAG 2.4.2).
 */
export function pageTitleKey(pathname: string): string | null {
  const exact: Record<string, string> = {
    [routes.protected.dashboard]: "shellNavToday",
    [routes.protected.tasks]: "shellNavTasks",
    [routes.protected.calendar]: "shellNavCalendar",
    [routes.protected.labels]: "labelsViewTitle",
    [routes.protected.profile]: "shellNavProfile",
    "/admin/health": "shellNavAdmin",
  };
  if (exact[pathname]) return exact[pathname];
  if (pathname.startsWith(`${routes.protected.tasks}/`)) return "taskDetailDocTitle";
  return null;
}
