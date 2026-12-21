"use client";

import { useQuery } from "@tanstack/react-query";
import { Settings2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useId } from "react";
import { routes } from "@/config/routes";
import { labelService } from "@/features/labels/lib/label-service";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";

const MAX_VISIBLE = 8;

/** Filtro de materia activo en `/tareas?etiqueta=`. */
function useActiveSubject() {
  const pathname = usePathname();
  const params = useSearchParams();
  return pathname === routes.protected.tasks ? params.get("etiqueta") : null;
}

/**
 * Materias (etiquetas) como accesos directos al listado filtrado. Lee la URL,
 * así que se envuelve en Suspense para no forzar el render en cliente.
 */
export function SubjectList(props: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<SubjectListBody {...props} activeId={null} />}>
      <SubjectListWithUrl {...props} />
    </Suspense>
  );
}

function SubjectListWithUrl(props: { onNavigate?: () => void }) {
  return <SubjectListBody {...props} activeId={useActiveSubject()} />;
}

function SubjectListBody({ onNavigate, activeId }: { onNavigate?: () => void; activeId: string | null }) {
  const { t } = useLanguage();
  const titleId = useId();
  const labelsQuery = useQuery({ queryKey: ["etiquetas"], queryFn: () => labelService.list() });
  const labels = labelsQuery.data ?? [];

  return (
    <section aria-labelledby={titleId} className="space-y-1">
      <div className="flex items-center justify-between pr-1 pl-3">
        <h2 id={titleId} className="text-xs font-medium text-subtle">
          {t("shellSubjects")}
        </h2>
        <Link
          href={routes.protected.labels}
          onClick={onNavigate}
          aria-label={t("shellSubjectsManage")}
          title={t("shellSubjectsManage")}
          className="inline-flex size-11 items-center justify-center rounded-md text-subtle transition-colors hover:bg-muted-soft hover:text-foreground"
        >
          <Settings2 className="size-4" aria-hidden />
        </Link>
      </div>
      {labelsQuery.isPending ? (
        <div className="space-y-3 px-3 py-2" aria-hidden>
          <div className="h-4 w-28 animate-pulse rounded bg-muted-soft" />
          <div className="h-4 w-20 animate-pulse rounded bg-muted-soft" />
        </div>
      ) : labelsQuery.isError ? (
        <button type="button" onClick={() => labelsQuery.refetch()} className="min-h-11 px-3 text-left text-sm text-danger underline">
          {t("taskLabelsError")} {t("taskLabelsRetry")}
        </button>
      ) : labels.length === 0 ? (
        <Link
          href={routes.protected.labels}
          onClick={onNavigate}
          className="block rounded-lg px-3 py-2 text-sm text-muted underline-offset-4 hover:underline"
        >
          {t("shellSubjectsEmpty")}
        </Link>
      ) : (
        <ul>
          {labels.slice(0, MAX_VISIBLE).map((label) => {
            const active = activeId === label.id;
            return (
              <li key={label.id}>
                <Link
                  href={`${routes.protected.tasks}?etiqueta=${encodeURIComponent(label.id)}`}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
                    active
                      ? "bg-muted-soft font-semibold text-foreground"
                      : "text-muted hover:bg-muted-soft hover:text-foreground",
                  )}
                >
                  <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-full ring-1 ring-inset ring-black/10"
                    style={{ backgroundColor: label.color }}
                  />
                  <span className="truncate">{label.name}</span>
                </Link>
              </li>
            );
          })}
          {labels.length > MAX_VISIBLE ? (
            <li>
              <Link
                href={routes.protected.labels}
                onClick={onNavigate}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm text-muted hover:text-foreground"
              >
                {t("shellSubjectsSeeAll")}
              </Link>
            </li>
          ) : null}
        </ul>
      )}
    </section>
  );
}
