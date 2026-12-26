"use client";

import { Ellipsis, LogOut, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { LanguageSwitcher } from "@/shared/components/language-switcher";
import { ThemeToggle } from "@/shared/components/theme-toggle";
import { Dialog } from "@/shared/ui/dialog";
import { useNewTask } from "../containers/new-task-provider";
import { accountNav, adminNav, isActivePath, primaryNav, type NavItem } from "../lib/nav-items";
import { useSignOut } from "../lib/use-sign-out";
import { AccountLink } from "./account-link";
import { SidebarLink } from "./nav-link";
import { SubjectList } from "./subject-list";

const tabClasses =
  "relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors";

function Tab({ item, active, label }: { item: NavItem; active: boolean; label: string }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(tabClasses, active ? "text-accent-strong" : "text-muted hover:text-foreground")}
    >
      {/* Marcapáginas superior para la pestaña activa. */}
      <span
        aria-hidden
        className={cn(
          "absolute top-0 h-[3px] w-8 rounded-b-full bg-accent transition-opacity",
          active ? "opacity-100" : "opacity-0",
        )}
      />
      <item.icon className="h-5 w-5" aria-hidden />
      {label}
    </Link>
  );
}

/** Barra inferior móvil (< lg) con acceso a crear tarea y hoja «Más». */
export function MobileNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { session } = useAuth();
  const { openNewTask } = useNewTask();
  const { signOut, pending, failed } = useSignOut();
  const [moreOpen, setMoreOpen] = useState(false);
  const [today, tasks, calendar, labels] = primaryNav;
  const isAdmin = session.user?.roles?.includes("ADMIN") ?? false;
  const moreItems = [labels, ...(isAdmin ? [adminNav] : [])];
  const profileActive = isActivePath(pathname, accountNav[0].href);
  const moreActive = profileActive || moreItems.some((item) => isActivePath(pathname, item.href));
  const close = () => setMoreOpen(false);

  return (
    <>
      <nav
        aria-label={t("shellMainNav")}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          <li>
            <Tab item={today} active={isActivePath(pathname, today.href)} label={t(today.labelKey)} />
          </li>
          <li>
            <Tab item={tasks} active={isActivePath(pathname, tasks.href)} label={t(tasks.shortKey ?? tasks.labelKey)} />
          </li>
          <li className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => openNewTask()}
              aria-label={t("shellNewTask")}
              className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-on-accent shadow-raised transition-transform active:scale-95"
            >
              <Plus className="h-6 w-6" aria-hidden />
            </button>
          </li>
          <li>
            <Tab
              item={calendar}
              active={isActivePath(pathname, calendar.href)}
              label={t(calendar.shortKey ?? calendar.labelKey)}
            />
          </li>
          <li>
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-haspopup="dialog"
              className={cn(tabClasses, "w-full", moreActive ? "text-accent-strong" : "text-muted hover:text-foreground")}
            >
              <Ellipsis className="h-5 w-5" aria-hidden />
              {t("shellNavMore")}
            </button>
          </li>
        </ul>
      </nav>

      <Dialog open={moreOpen} onClose={close} title={t("shellMoreTitle")} closeLabel={t("shellClose")}>
        <div className="space-y-6">
          <div className="flex items-center gap-1 rounded-xl border border-border p-1">
            <AccountLink active={profileActive} onNavigate={close} />
            <button
              type="button"
              onClick={signOut}
              disabled={pending}
              aria-label={pending ? t("shellSigningOut") : t("shellSignOut")}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-60"
            >
              <LogOut className="size-[18px]" aria-hidden />
            </button>
          </div>
          {failed ? (
            <p role="alert" className="text-sm text-danger">
              {t("shellSignOutError")}
            </p>
          ) : null}
          <ul className="space-y-0.5">
            {moreItems.map((item) => (
              <li key={item.href}>
                <SidebarLink href={item.href} active={isActivePath(pathname, item.href)} onNavigate={close}>
                  <item.icon className="size-[18px]" aria-hidden />
                  {t(item.labelKey)}
                </SidebarLink>
              </li>
            ))}
          </ul>
          <SubjectList onNavigate={close} />
          <div
            role="group"
            aria-label={t("shellPreferences")}
            className="flex items-center justify-between gap-3 border-t border-border pt-4"
          >
            <span aria-hidden className="text-sm text-muted">{t("shellPreferences")}</span>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </Dialog>
    </>
  );
}
