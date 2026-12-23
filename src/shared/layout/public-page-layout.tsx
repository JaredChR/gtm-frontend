"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, Github, Heart, Menu, X } from "lucide-react";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import { Logo } from "../brand/logo";
import { LanguageSwitcher } from "../components/language-switcher";
import { ScrollToTopButton } from "../components/scroll-to-top";
import { SectionLink } from "../components/section-link";
import { SiteFooter } from "../components/site-footer";
import { SkipLink } from "../components/skip-link";
import { ThemeToggle } from "../components/theme-toggle";
import { buttonClasses } from "../ui/button";

interface PublicPageLayoutProps {
  children: ReactNode;
  className?: string;
}

function GithubLinks() {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
      }}
      onKeyDown={(event) => {
        if (expanded && event.key === "Escape") {
          event.stopPropagation();
          setExpanded(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={expanded}
        aria-controls="github-links"
        onClick={() => setExpanded(!expanded)}
        className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 hover:bg-muted-soft aria-expanded:bg-muted-soft"
      >
        <Github size={17} aria-hidden />
        {t("publicNavGithub")}
        <ChevronDown size={15} aria-hidden className={cn("ml-auto", expanded && "rotate-180")} />
      </button>
      <ul
        id="github-links"
        hidden={!expanded}
        className="mt-1 divide-y divide-rule rounded-xl border border-rule bg-surface p-1 lg:absolute lg:left-0 lg:w-60 lg:shadow-raised"
      >
        {(["frontend", "backend"] as const).map((repo) => (
          <li key={repo}>
            <a
              href={site.repositories[repo]}
              className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-muted-soft focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span>
                {t(repo === "frontend" ? "landingOpenFrontend" : "landingOpenBackend")}
                <span className="block text-xs text-muted">{site.repositories[repo].split("/").pop()}</span>
              </span>
              <ArrowUpRight size={16} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PublicPageLayout({ children, className }: PublicPageLayoutProps) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const isHome = pathname === routes.public.home;
  const isEntry =
    pathname === routes.public.login ||
    pathname === routes.public.register ||
    pathname === routes.public.forgotPassword ||
    pathname === routes.public.resetPassword ||
    pathname.startsWith("/auth/callback/");
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  const navItems = [
    { label: t("publicNavFeatures"), href: "/#funciones" },
    { label: t("publicNavHow"), href: "/#como-funciona" },
  ] as const;

  return (
    <div className={cn("flex min-h-dvh flex-col bg-background text-foreground", className)}>
      <SkipLink />
      <header
        className="sticky top-0 z-40 border-b border-rule bg-background"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
        onKeyDown={(event) => {
          if (open && event.key === "Escape") {
            setOpen(false);
            trigger.current?.focus();
          }
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-1 px-4 sm:h-19 sm:px-8 lg:gap-4 xl:gap-10">
          <Link
            href={routes.public.home}
            className="mr-auto flex rounded-lg lg:mr-0"
            onClick={() => setOpen(false)}
          >
            <Logo />
          </Link>
          {!isEntry && (
            <>
              <Link
                href={routes.public.login}
                className={buttonClasses("ghost", "md", "px-3 lg:hidden")}
              >
                {t("publicLogin")}
              </Link>
              <button
                type="button"
                ref={trigger}
                aria-expanded={open}
                aria-label={t("publicMenu")}
                aria-controls="public-menu"
                onClick={() => setOpen(!open)}
                className={buttonClasses("ghost", "icon", "lg:hidden")}
              >
                {open ? <X aria-hidden /> : <Menu aria-hidden />}
              </button>
            </>
          )}
          <div
            id="public-menu"
            className={cn(
              "flex flex-1 items-center lg:justify-between",
              isEntry
                ? "justify-end lg:justify-end"
                : "absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] flex-col items-stretch gap-3 overflow-auto border-b border-border bg-background px-5 py-4 shadow-raised lg:static lg:flex-row lg:items-center lg:overflow-visible lg:border-0 lg:p-0 lg:shadow-none",
              !isEntry && !open && "hidden lg:flex",
            )}
          >
            {!isEntry && (
              <nav
                aria-label={t("publicNav")}
                className="flex flex-col gap-1 text-sm font-medium lg:flex-row"
              >
                {navItems.map((item) => (
                  <SectionLink
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-3 hover:text-accent"
                  >
                    {item.label}
                  </SectionLink>
                ))}
                <GithubLinks />
                <SectionLink
                  href="/#donacion"
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center gap-2 rounded-lg px-3 hover:text-accent"
                >
                  <Heart size={17} aria-hidden className="text-accent" />
                  {t("publicNavSupport")}
                </SectionLink>
              </nav>
            )}
            <div className="flex items-center gap-1">
              <LanguageSwitcher className="border-transparent bg-transparent p-0 [&_button]:min-w-9 [&_button]:px-1.5 [&_button]:shadow-none max-sm:[&_[data-code]]:hidden [&_button[aria-pressed=true]]:bg-muted-soft" />
              <ThemeToggle className="border-transparent bg-transparent" />
              {!isEntry && (
                <>
                  <span aria-hidden className="mx-2 hidden h-5 w-px bg-border lg:block" />
                  <Link
                    href={routes.public.login}
                    className={buttonClasses("ghost", "md", "hidden lg:inline-flex")}
                  >
                    {t("publicLogin")}
                  </Link>
                  <Link
                    href={routes.public.register}
                    onClick={() => setOpen(false)}
                    className={buttonClasses("primary", "md", "ml-auto px-3 lg:ml-2 lg:px-5")}
                  >
                    {t("publicRegister")}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      <main
        id="contenido-principal"
        tabIndex={-1}
        className={cn(
          "flex-1 outline-none",
          isEntry && "grid bg-surface",
          !isHome && !isEntry && "mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10",
        )}
      >
        {children}
      </main>
      <SiteFooter compact={isEntry} />
      <ScrollToTopButton />
    </div>
  );
}
