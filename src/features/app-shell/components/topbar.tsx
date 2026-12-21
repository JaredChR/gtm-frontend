"use client";

import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { routes } from "@/config/routes";
import { useLanguage } from "@/providers/language-provider";
import { LogoMark } from "@/shared/brand/logo";
import { Button } from "@/shared/ui/button";
import { useNewTask } from "../containers/new-task-provider";

/** Barra superior: búsqueda global de tareas y creación rápida. */
export function Topbar() {
  const { t } = useLanguage();
  const router = useRouter();
  const { openNewTask } = useNewTask();
  // En «Mis tareas» la búsqueda vive en el propio listado: no se duplica.
  const onTasksPage = usePathname() === routes.protected.tasks;

  // Sin JavaScript el formulario funciona igual como GET a /tareas?q=…
  const onSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const query = String(new FormData(form).get("q") ?? "").trim();
    // El término pasa al filtro de la página de tareas, que lo muestra y edita.
    form.reset();
    router.push(
      query
        ? `${routes.protected.tasks}?q=${encodeURIComponent(query)}`
        : routes.protected.tasks,
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-10">
        <Link
          href={routes.protected.dashboard}
          className="rounded-lg lg:hidden"
          aria-label={t("shellNavToday")}
        >
          <LogoMark />
        </Link>
        {onTasksPage ? (
          <div className="flex-1" />
        ) : (
          <form
            role="search"
            action={routes.protected.tasks}
            onSubmit={onSearch}
            className="min-w-0 flex-1 lg:max-w-md"
          >
            <label htmlFor="busqueda-global" className="sr-only">
              {t("shellSearchLabel")}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
                aria-hidden
              />
              <input
                id="busqueda-global"
                name="q"
                type="search"
                autoComplete="off"
                placeholder={t("shellSearchPlaceholder")}
                className="h-11 w-full rounded-lg border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
              />
            </div>
          </form>
        )}
        <Button
          onClick={() => openNewTask()}
          className="ml-auto hidden lg:inline-flex"
        >
          <Plus className="h-4 w-4" aria-hidden />
          {t("shellNewTask")}
        </Button>
      </div>
    </header>
  );
}
