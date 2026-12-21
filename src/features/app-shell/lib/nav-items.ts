import {
  Activity,
  CalendarCheck,
  CalendarDays,
  ListTodo,
  Tags,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { routes } from "@/config/routes";

export interface NavItem {
  href: string;
  labelKey: string;
  /** Etiqueta abreviada para la barra inferior móvil. */
  shortKey?: string;
  icon: LucideIcon;
}

export const primaryNav: NavItem[] = [
  { href: routes.protected.dashboard, labelKey: "shellNavToday", icon: CalendarCheck },
  { href: routes.protected.tasks, labelKey: "shellNavTasks", shortKey: "shellNavTasksShort", icon: ListTodo },
  { href: routes.protected.calendar, labelKey: "shellNavCalendar", shortKey: "shellNavCalendarShort", icon: CalendarDays },
  { href: routes.protected.labels, labelKey: "shellNavLabels", icon: Tags },
];

export const accountNav: NavItem[] = [
  { href: routes.protected.profile, labelKey: "shellNavProfile", icon: UserRound },
];

export const adminNav: NavItem = {
  href: routes.protected.adminHealth,
  labelKey: "shellNavAdmin",
  icon: Activity,
};

export function isActivePath(pathname: string | null, href: string) {
  return pathname === href || Boolean(pathname?.startsWith(`${href}/`));
}
