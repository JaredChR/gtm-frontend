"use client";

import { ChevronRight, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { routes } from "@/config/routes";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/feedback";
import type { Label } from "@/types/label";

interface LabelBoardProps {
  labels: Label[];
  /** Pendientes por materia; `null` si el recuento no está disponible. */
  pendingCounts: Map<string, number> | null;
  /** Id del encabezado que da nombre a la lista. */
  labelledBy: string;
  onEdit: (label: Label) => void;
  onDelete: (label: Label) => void;
}

export function labelTasksHref(label: Label) {
  return `${routes.protected.tasks}?etiqueta=${encodeURIComponent(label.id)}`;
}

/** Materias en filas separadas por reglas: punto, nombre, pendientes y acciones. */
export function LabelBoard({ labels, pendingCounts, labelledBy, onEdit, onDelete }: LabelBoardProps) {
  const { t, tf } = useLanguage();

  const pendingText = (label: Label) => {
    if (!pendingCounts) return null;
    const count = pendingCounts.get(label.id) ?? 0;
    if (count === 0) return t("labelsViewPendingNone");
    return count === 1 ? t("labelsViewPendingOne") : tf("labelsViewPending", { count });
  };

  return (
    <ul aria-labelledby={labelledBy} className="divide-y divide-rule">
      {labels.map((label) => {
        const pending = pendingText(label);
        return (
          <li key={label.id} className="flex items-center gap-1 py-2 pl-1 pr-1 sm:py-3 sm:pl-2 sm:pr-3">
            {/* El nombre accesible sale del texto visible (WCAG 2.5.3): «Cálculo, 3 pendientes, Ver tareas». */}
            <Link
              href={labelTasksHref(label)}
              className="group flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span
                aria-hidden
                className="h-7 w-5 shrink-0 rounded-t-sm [clip-path:polygon(0_0,100%_0,100%_100%,50%_76%,0_100%)] sm:h-9 sm:w-6"
                style={{ backgroundColor: label.color }}
              />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold wrap-anywhere underline-offset-4 group-hover:underline sm:text-lg">
                  {label.name}
                </span>
                {pending ? (
                  <span className="block text-xs tabular-nums text-muted">
                    <span className="sr-only">, </span>
                    {pending}
                  </span>
                ) : null}
              </span>
              <span className="sr-only shrink-0 text-sm font-medium text-accent-strong sm:not-sr-only">
                <span className="sr-only">, </span>
                {t("labelsViewOpenTasks")}
              </span>
              <ChevronRight aria-hidden className="size-4 shrink-0 text-subtle" />
            </Link>
            <Button
              variant="ghost"
              size="icon"
              aria-label={tf("labelsViewEditOf", { name: label.name })}
              title={t("labelsViewEdit")}
              className="text-muted hover:text-foreground"
              onClick={() => onEdit(label)}
            >
              <Pencil aria-hidden className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={tf("labelsViewDeleteOf", { name: label.name })}
              title={t("labelsViewDelete")}
              className="text-muted hover:bg-danger-soft hover:text-danger"
              onClick={() => onDelete(label)}
            >
              <Trash2 aria-hidden className="size-4" />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

export function LabelBoardSkeleton() {
  return (
    <div aria-hidden className="divide-y divide-rule">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 px-3.5 py-4 sm:px-4">
          <Skeleton className="size-4 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="size-8 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

/** Dibujo de margen: separadores de cuaderno con pestañas de colores (decorativo). */
export function SubjectTabsSketch() {
  return (
    <svg aria-hidden viewBox="0 0 120 80" fill="none" className="h-20 w-auto">
      <rect x="14" y="8" width="78" height="64" rx="6" stroke="currentColor" strokeWidth="2" />
      <path d="M28 8v64" stroke="currentColor" strokeWidth="2" />
      {[20, 32, 44, 56].map((y) => (
        <circle key={y} cx="21" cy={y} r="2.5" stroke="currentColor" strokeWidth="1.5" />
      ))}
      <path d="M38 26h40M38 36h32M38 46h36" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <rect x="92" y="14" width="14" height="13" rx="3" fill="#3C7FC4" />
      <rect x="92" y="31" width="14" height="13" rx="3" fill="#3F8A3A" />
      <rect x="92" y="48" width="14" height="13" rx="3" fill="#D0602A" />
    </svg>
  );
}
