"use client";

import Link from "next/link";
import { ReactNode, useEffect, useState } from "react";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "../components/theme-toggle";
import { LanguageSwitcher } from "../components/language-switcher";
import { useLanguage } from "@/providers/language-provider";
import { SiteFooter } from "../components/site-footer";
import { ScrollToTopButton } from "../components/scroll-to-top";
import { SkipLink } from "../components/skip-link";

interface PublicPageLayoutProps {
  children: ReactNode;
  className?: string;
}

export function PublicPageLayout({
  children,
  className,
}: PublicPageLayoutProps) {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { label: t("home"), href: routes.public.home },
    { label: t("pricing"), href: "#precios" },
    { label: t("contact"), href: "#contacto" },
  ];
  return (
    <div className={cn("min-h-screen text-[var(--foreground)]", className)}>
      <SkipLink />
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-xl transition-all duration-300 ease-out",
          scrolled ? "shadow-lg translate-y-0 opacity-100" : "shadow-sm translate-y-0 opacity-95",
        )}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 sm:py-4">
          <Link
            href={routes.public.home}
            className="group flex shrink-0 flex-col items-center transition-transform duration-300 hover:scale-105"
          >
            <span className="text-xl font-black tracking-[0.15em] bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 bg-clip-text text-transparent transition-all duration-300 group-hover:tracking-[0.35em] group-hover:from-orange-400 group-hover:via-orange-500 group-hover:to-orange-400 sm:text-2xl sm:tracking-[0.25em]">
              GTM
            </span>
            <span className="hidden text-[8px] font-medium tracking-[0.15em] text-[var(--text-muted)] transition-all duration-300 group-hover:text-orange-600 dark:group-hover:text-orange-400 sm:block">
              GESTOR DE TAREAS MODERNO
            </span>
          </Link>
          <nav className="order-3 flex w-full flex-wrap items-center justify-center gap-1 text-sm font-medium lg:order-2 lg:w-auto lg:gap-3">
            {navItems.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-md px-2 py-2 text-[var(--text-secondary)] transition hover:-translate-y-0.5 hover:bg-orange-100 hover:text-orange-700 dark:hover:bg-zinc-800 dark:hover:text-orange-400 sm:px-3"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="order-2 ml-auto flex flex-col items-end gap-2 lg:order-3 lg:ml-0 lg:flex-row lg:items-center lg:gap-3">
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle className="h-11 w-11" />
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={routes.public.login}
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:-translate-y-0.5 hover:bg-orange-100 hover:text-orange-700 hover:border-orange-300 dark:hover:bg-zinc-800 dark:hover:text-orange-400 sm:px-4 sm:text-sm"
              >
                {t("login")}
              </Link>
              <Link
                href={routes.public.register}
                className="inline-flex min-h-11 items-center rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-strong)] px-3 py-2 text-xs font-semibold text-white shadow-lg shadow-[var(--glow)] transition hover:-translate-y-0.5 sm:px-4 sm:text-sm"
              >
                {t("register")}
              </Link>
            </div>
          </div>
        </div>
      </header>
      <main id="contenido-principal" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 outline-none sm:px-6 sm:py-10">
        {children}
      </main>
      <SiteFooter />
      <ScrollToTopButton />
    </div>
  );
}
