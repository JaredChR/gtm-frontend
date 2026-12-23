"use client";

import Link from "next/link";
import { routes } from "@/config/routes";
import { useDocumentTitle } from "@/lib/use-document-title";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { LostPage } from "@/shared/brand/sketches";
import { buttonClasses } from "@/shared/ui/button";

/** Dirección inexistente: explica qué pasó y ofrece el siguiente paso útil. */
export function NotFoundPage() {
  const { t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const title = t("notFoundTitle");
  const [first, second] = isAuthenticated
    ? [
        { href: routes.protected.dashboard, label: t("notFoundToday") },
        { href: routes.protected.tasks, label: t("shellNavTasks") },
      ]
    : [
        { href: routes.public.home, label: t("notFoundHome") },
        { href: routes.public.login, label: t("notFoundLogin") },
      ];

  useDocumentTitle(`${title} — GTM`);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-5 py-12 text-center sm:py-20">
      <p
        aria-hidden
        className="flex items-center justify-center text-[clamp(6rem,26vw,12rem)] font-bold leading-none tracking-[-0.06em] motion-safe:animate-settle"
      >
        4<LostPage className="mx-1 h-[1em] w-auto" />4
      </p>
      <h1 className="mt-8 text-3xl font-bold tracking-[-0.04em] text-balance sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-md text-pretty text-muted">{t("notFoundDescription")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={first.href} className={buttonClasses("primary", "lg")}>{first.label}</Link>
        <Link href={second.href} className={buttonClasses("outline", "lg")}>{second.label}</Link>
      </div>
    </div>
  );
}
