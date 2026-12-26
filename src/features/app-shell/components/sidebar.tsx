"use client";

import { useQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { routes } from "@/config/routes";
import { taskKeys } from "@/features/tasks/lib/task-queries";
import { taskService } from "@/features/tasks/lib/task-service";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { Logo } from "@/shared/brand/logo";
import { LanguageSwitcher } from "@/shared/components/language-switcher";
import { ThemeToggle } from "@/shared/components/theme-toggle";
import { adminNav, isActivePath, primaryNav } from "../lib/nav-items";
import { useSignOut } from "../lib/use-sign-out";
import { AccountLink } from "./account-link";
import { SidebarLink } from "./nav-link";
import { SubjectList } from "./subject-list";

/**
 * Navegación lateral de escritorio (≥ lg): secciones, materias y, al pie, la
 * ficha de la cuenta (acceso al perfil), preferencias y cierre de sesión.
 */
export function Sidebar() {
  const pathname = usePathname();
  const { t, tf } = useLanguage();
  const { session } = useAuth();
  const { signOut, pending, failed } = useSignOut();
  const isAdmin = session.user?.roles?.includes("ADMIN") ?? false;
  // Comparte caché con el resumen de «Hoy»: no añade peticiones al navegar.
  const statsQuery = useQuery({ queryKey: taskKeys.stats(), queryFn: () => taskService.getStats() });
  const pendingCount = statsQuery.data?.pendientes ?? 0;

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-surface lg:flex">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Link href={routes.protected.dashboard} className="rounded-lg">
          <Logo tagline={t("shellTagline")} />
        </Link>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto px-3 pt-3 pb-4">
        <nav aria-label={t("shellMainNav")}>
          <ul className="space-y-0.5">
            {primaryNav.map((item) => {
              const showCount = item.href === routes.protected.tasks && pendingCount > 0;
              return (
                <li key={item.href}>
                  <SidebarLink
                    href={item.href}
                    active={isActivePath(pathname, item.href)}
                    describedBy={showCount ? "sidebar-pendientes" : undefined}
                  >
                    <item.icon className="size-[18px] shrink-0" aria-hidden />
                    {t(item.labelKey)}
                    {showCount ? (
                      <span
                        aria-hidden
                        className="ml-auto rounded-md bg-muted-soft px-1.5 py-0.5 text-xs font-medium tabular-nums text-muted"
                      >
                        {pendingCount}
                      </span>
                    ) : null}
                  </SidebarLink>
                </li>
              );
            })}
            {isAdmin ? (
              <li>
                <SidebarLink href={adminNav.href} active={isActivePath(pathname, adminNav.href)}>
                  <adminNav.icon className="size-[18px] shrink-0" aria-hidden />
                  {t(adminNav.labelKey)}
                </SidebarLink>
              </li>
            ) : null}
          </ul>
          {pendingCount > 0 ? (
            <span id="sidebar-pendientes" className="sr-only">
              {pendingCount === 1 ? t("shellPendingOne") : tf("shellPendingCount", { count: pendingCount })}
            </span>
          ) : null}
        </nav>

        <SubjectList />
      </div>

      <div className="shrink-0 space-y-2 border-t border-border p-3">
        <div className="flex items-center gap-1">
          <AccountLink active={isActivePath(pathname, routes.protected.profile)} />
          <button
            type="button"
            onClick={signOut}
            disabled={pending}
            aria-label={pending ? t("shellSigningOut") : t("shellSignOut")}
            title={t("shellSignOut")}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-60"
          >
            <LogOut className="size-[18px]" aria-hidden />
          </button>
        </div>
        {failed ? (
          <p role="alert" className="px-1 text-sm text-danger">
            {t("shellSignOutError")}
          </p>
        ) : null}
        <div
          role="group"
          aria-label={t("shellPreferences")}
          className="flex items-center justify-between gap-2 px-1"
        >
          <LanguageSwitcher />
          <ThemeToggle className="border-transparent bg-transparent" />
        </div>
      </div>
    </aside>
  );
}
