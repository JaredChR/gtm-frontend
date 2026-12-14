"use client";

import { useState, type FormEvent } from "react";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import type { Subtask } from "@/types/task";

interface SubtaskChecklistProps {
  subtasks: Subtask[];
  loading?: boolean;
  error?: string | null;
  busy?: boolean;
  deletingId?: string | null;
  onRetry?: () => void;
  onAdd: (title: string) => void;
  onToggle: (subtask: Subtask) => void;
  onDelete: (subtaskId: string) => void;
}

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
  const { t } = useLanguage();
  const [title, setTitle] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length < 1 || trimmed.length > 120) {
      setValidationError(t("subtasksValidationTitle"));
      return;
    }
    setValidationError(null);
    onAdd(trimmed);
    setTitle("");
  };

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">
        {t("subtasksTitle")}
      </h2>

      {loading ? (
        <p className="text-sm text-[var(--text-secondary)]">
          {t("subtasksLoading")}
        </p>
      ) : error && !subtasks.length ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm font-medium text-[var(--danger)]">
            {error}
          </p>
          {onRetry ? (
            <Button type="button" variant="outline" onClick={onRetry}>
              {t("subtasksRetry")}
            </Button>
          ) : null}
        </div>
      ) : (
        <ul className="space-y-2">
          {subtasks.length ? (
            subtasks.map((subtask) => (
              <li
                key={subtask.id}
                className="flex items-center justify-between gap-2 rounded-md border border-[var(--border)] px-3 py-2"
              >
                <label className="flex min-h-11 flex-1 items-center gap-2 text-sm text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={subtask.completed}
                    disabled={busy}
                    onChange={() => onToggle(subtask)}
                    aria-label={`${t("subtasksToggleLabel")}: ${subtask.title}`}
                    className="h-4 w-4"
                  />
                  <span className={subtask.completed ? "line-through opacity-70" : ""}>
                    {subtask.title}
                  </span>
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-10"
                  disabled={busy}
                  aria-label={`${t("subtasksDeleteLabel")}: ${subtask.title}`}
                  onClick={() => onDelete(subtask.id)}
                >
                  {deletingId === subtask.id
                    ? t("subtasksDeleting")
                    : t("labelsDeleteButton")}
                </Button>
              </li>
            ))
          ) : (
            <li className="text-sm text-[var(--text-secondary)]">
              {t("subtasksEmpty")}
            </li>
          )}
        </ul>
      )}

      {error && subtasks.length ? (
        <p role="alert" className="text-sm font-medium text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row sm:items-end" noValidate>
        <div className="flex-1 space-y-1">
          <label
            htmlFor="nueva-subtarea"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            {t("subtasksAddLabel")}
          </label>
          <Input
            id="nueva-subtarea"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={t("subtasksAddPlaceholder")}
            maxLength={120}
          />
        </div>
        <Button type="submit" className="min-h-11" disabled={busy}>
          {t("subtasksAddButton")}
        </Button>
      </form>
      {validationError ? (
        <p role="alert" className="text-sm font-medium text-[var(--danger)]">
          {validationError}
        </p>
      ) : null}
    </section>
  );
}
