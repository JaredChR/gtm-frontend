"use client";

import Link from "next/link";
import { routes } from "@/config/routes";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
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
    <section className="space-y-2">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">
        {t("taskLabelsTitle")}
      </h2>
      {loading ? (
        <p className="text-sm text-[var(--text-secondary)]">
          {t("taskLabelsLoading")}
        </p>
      ) : error ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm font-medium text-[var(--danger)]">
            {error}
          </p>
          {onRetry ? (
            <Button type="button" variant="outline" onClick={onRetry}>
              {t("taskLabelsRetry")}
            </Button>
          ) : null}
        </div>
      ) : labels.length === 0 ? (
        <div className="space-y-2 text-sm text-[var(--text-secondary)]">
          <p>{t("taskLabelsEmpty")}</p>
          <Link
            href={routes.protected.labels}
            className="inline-flex min-h-10 items-center font-medium text-[var(--accent)] underline"
          >
            {t("taskLabelsGoToLabels")}
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {labels.map((label) => {
            const selected = selectedIds.includes(label.id);
            return (
              <label
                key={label.id}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                  selected
                    ? "border-[var(--accent)] bg-[var(--muted-soft)] text-[var(--text-primary)]"
                    : "border-[var(--border)] text-[var(--text-secondary)]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={busy}
                  onChange={() => onToggle(label.id)}
                  className="h-4 w-4"
                />
                <span
                  aria-hidden
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: label.color }}
                />
                {label.name}
              </label>
            );
          })}
        </div>
      )}
    </section>
  );
}
