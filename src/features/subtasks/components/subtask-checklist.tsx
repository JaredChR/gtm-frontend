"use client";

import { Plus, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/feedback";
import { Checkbox, Input } from "@/shared/ui/input";
import type { Subtask } from "@/types/task";

interface SubtaskChecklistProps {
  subtasks: Subtask[];
  loading?: boolean;
  error?: string | null;
  busy?: boolean;
  deletingId?: string | null;
  onRetry?: () => void;
  /** Se rechaza si no se pudo guardar; el texto vuelve al campo. */
  onAdd: (title: string) => Promise<unknown>;
  onToggle: (subtask: Subtask) => void;
  onDelete: (subtaskId: string) => void;
}

/**
 * Pasos de la tarea como lista de comprobación con progreso. Añadir un paso
 * deja el foco en el campo para seguir escribiendo el siguiente.
 */
export function SubtaskChecklist({
  subtasks,
  loading,
  error,
  busy,
  deletingId,
  onRetry,
  onAdd,
  onToggle,
  onDelete,
}: SubtaskChecklistProps) {
  const { t, tf } = useLanguage();
  const [title, setTitle] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const done = subtasks.filter((subtask) => subtask.completed).length;
  const total = subtasks.length;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length < 1 || trimmed.length > 120) {
      setValidationError(t("subtasksValidationTitle"));
      return;
    }
    setValidationError(null);
    setTitle("");
    onAdd(trimmed).catch(() => setTitle((current) => current || trimmed));
  };

  return (
    <section aria-labelledby="subtareas-titulo" className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="subtareas-titulo" className="text-base font-semibold">
          {t("subtasksTitle")}
        </h2>
        {total > 0 ? (
          <p className="text-sm tabular-nums text-muted">
            {tf("subtasksProgress", { done, total })}
          </p>
        ) : null}
      </div>
      {total > 0 ? (
        <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted-soft">
          <div
            className="h-full rounded-full bg-success transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${Math.round((done / total) * 100)}%` }}
          />
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-2" aria-busy="true">
          <span className="sr-only">{t("subtasksLoading")}</span>
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-11 w-2/3 rounded-lg" />
        </div>
      ) : error && !total ? (
        <InlineAlert
          tone="danger"
          action={
            onRetry ? (
              <Button variant="outline" size="sm" onClick={onRetry}>
                {t("subtasksRetry")}
              </Button>
            ) : null
          }
        >
          {error}
        </InlineAlert>
      ) : total > 0 ? (
        <ul className="divide-y divide-rule rounded-xl border border-border bg-surface">
          {subtasks.map((subtask) => (
            <li key={subtask.id} className="flex items-center gap-1 pr-1 pl-1.5">
              <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 px-1.5 py-1.5 text-sm">
                <Checkbox
                  tone="success"
                  checked={subtask.completed}
                  disabled={busy}
                  onChange={() => onToggle(subtask)}
                  aria-label={`${t("subtasksToggleLabel")}: ${subtask.title}`}
                />
                <span className={cn("min-w-0 break-words", subtask.completed && "text-muted line-through")}>
                  {subtask.title}
                </span>
              </label>
              <button
                type="button"
                disabled={busy}
                aria-label={`${t("subtasksDeleteLabel")}: ${subtask.title}`}
                title={t("subtasksDeleteLabel")}
                onClick={() => onDelete(subtask.id)}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-subtle transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-60"
              >
                {deletingId === subtask.id ? (
                  <span className="sr-only">{t("subtasksDeleting")}</span>
                ) : null}
                <X aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">{t("subtasksEmptyHint")}</p>
      )}

      {error && total ? <InlineAlert tone="danger">{error}</InlineAlert> : null}

      <form onSubmit={submit} className="flex gap-2" noValidate>
        <label htmlFor="nueva-subtarea" className="sr-only">
          {t("subtasksAddLabel")}
        </label>
        <Input
          id="nueva-subtarea"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setValidationError(null);
          }}
          placeholder={t("subtasksAddPlaceholder")}
          maxLength={120}
          aria-invalid={validationError ? true : undefined}
          aria-describedby={validationError ? "nueva-subtarea-error" : undefined}
          className="min-w-0 flex-1"
        />
        <Button type="submit" variant="outline" disabled={busy} aria-label={t("subtasksAddButton")}>
          <Plus aria-hidden className="size-4" />
          <span className="hidden sm:inline">{t("subtasksAddButton")}</span>
        </Button>
      </form>
      {validationError ? (
        <p id="nueva-subtarea-error" role="alert" className="text-sm font-medium text-danger">
          {validationError}
        </p>
      ) : null}
    </section>
  );
}
