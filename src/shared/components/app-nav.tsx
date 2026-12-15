"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { useLanguage } from "@/providers/language-provider";

export function AppNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems = [
    { label: t("dashboard"), href: routes.protected.dashboard },
    { label: t("tasks"), href: routes.protected.tasks },
    { label: t("calendar"), href: routes.protected.calendar },
    { label: t("labels"), href: routes.protected.labels },
    { label: t("profile"), href: routes.protected.profile },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--card)]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
        <Link
          href={routes.protected.dashboard}
          className="shrink-0 text-lg font-semibold tracking-tight text-[var(--foreground)] transition hover:text-[var(--accent)]"
        >
          {t("brand")}
        </Link>
        <nav className="order-3 flex w-full flex-wrap items-center justify-center gap-1 text-sm font-medium lg:order-2 lg:w-auto lg:justify-start lg:gap-3">
          {navItems.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-md px-2 py-2 transition hover:-translate-y-0.5 sm:px-3",
                  isActive
                    ? "bg-gradient-to-r from-[var(--accent)] to-[var(--accent-strong)] text-white shadow-lg shadow-[var(--glow)]"
                    : "text-[var(--foreground)] hover:bg-[var(--muted-soft)] dark:hover:bg-slate-800",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="order-2 ml-auto flex items-center gap-2 lg:order-3 lg:ml-0">
          <LanguageSwitcher />
          <ThemeToggle className="h-11 w-11" />
        </div>
      </div>
    </header>
  );
}
