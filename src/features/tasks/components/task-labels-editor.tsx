"use client";

import { Checkbox } from "@/shared/ui/input";
import Link from "next/link";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/feedback";
import type { Label } from "@/types/label";

interface TaskLabelsEditorProps {
  labels: Label[];
  selectedIds: string[];
  loading?: boolean;
  error?: string | null;
  busy?: boolean;
  onRetry?: () => void;
  onToggle: (labelId: string) => void;
}

/**
 * Materias de la tarea como fichas marcables. Cada ficha es una casilla real
 * (nombre accesible = materia) y el estado se ve por relleno y marca, no solo
 * por el color de la materia.
 */
export function TaskLabelsEditor({
  labels,
  selectedIds,
  loading,
  error,
  busy,
  onRetry,
  onToggle,
}: TaskLabelsEditorProps) {
  const { t } = useLanguage();

  return (
    <fieldset className="space-y-3" aria-busy={busy || undefined}>
      <legend className="text-sm font-semibold">{t("taskSubjectsTitle")}</legend>
      {loading ? (
        <div className="flex gap-2" aria-hidden>
          <Skeleton className="h-11 w-24 rounded-full" />
          <Skeleton className="h-11 w-20 rounded-full" />
        </div>
      ) : labels.length === 0 && !error ? (
        <p className="text-sm text-muted">
          {t("taskSubjectsEmpty")}{" "}
          <Link
            href={routes.protected.labels}
            className="font-medium text-accent-strong underline underline-offset-4"
          >
            {t("taskSubjectsCreate")}
          </Link>
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {labels.map((label) => {
            const selected = selectedIds.includes(label.id);
            return (
              <label
                key={label.id}
                className={cn(
                  "inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm transition-colors",
                  "has-disabled:cursor-wait has-disabled:opacity-70",
                  selected
                    ? "border-accent bg-accent-soft font-medium text-accent-strong"
                    : "border-border text-muted hover:border-border-strong hover:text-foreground",
                )}
              >
                <Checkbox
                  checked={selected}
                  disabled={busy}
                  onChange={() => onToggle(label.id)}
                />
                <span
                  className="inline-flex min-w-0 items-center gap-2 wrap-anywhere"
                >
                  <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-full ring-1 ring-inset ring-black/10"
                    style={{ backgroundColor: label.color }}
                  />
                  {label.name}
                </span>
              </label>
            );
          })}
        </div>
      )}
      {error ? (
        <InlineAlert
          tone="danger"
          action={
            onRetry ? (
              <Button variant="outline" size="sm" onClick={onRetry}>
                {t("taskLabelsRetry")}
              </Button>
            ) : null
          }
        >
          {error}
        </InlineAlert>
      ) : null}
    </fieldset>
  );
}
