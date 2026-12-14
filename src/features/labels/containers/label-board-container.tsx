"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import type { Label } from "@/types/label";
import { LabelBoard } from "../components/label-board";
import { labelService } from "../lib/label-service";

const COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

export function LabelBoardContainer() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [colorHex, setColorHex] = useState("#24547A");
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const etiquetasQuery = useQuery({
    queryKey: ["etiquetas"],
    queryFn: () => labelService.list(),
  });

  const invalidar = async () => {
    await queryClient.invalidateQueries({ queryKey: ["etiquetas"] });
    await queryClient.invalidateQueries({ queryKey: ["tareas"] });
    await queryClient.invalidateQueries({ queryKey: ["tarea"] });
  };

  const guardarMutation = useMutation({
    mutationFn: () =>
      editingId
        ? labelService.update(editingId, { nombre: nombre.trim(), colorHex })
        : labelService.create({ nombre: nombre.trim(), colorHex }),
    onSuccess: async () => {
      setFormError(null);
      setActionError(null);
      setEditingId(null);
      setNombre("");
      setColorHex("#24547A");
      await invalidar();
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : t("labelsErrorSave"));
    },
  });

  const eliminarMutation = useMutation({
    mutationFn: (labelId: string) => labelService.remove(labelId),
    onSuccess: async () => {
      setActionError(null);
      await invalidar();
    },
    onError: (err) => {
      setActionError(
        err instanceof Error ? err.message : t("labelsErrorDelete"),
      );
    },
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = nombre.trim();
    if (trimmed.length < 1 || trimmed.length > 60) {
      setFormError(t("labelsValidationName"));
      return;
    }
    if (!COLOR_PATTERN.test(colorHex)) {
      setFormError(t("labelsValidationColor"));
      return;
    }
    setFormError(null);
    guardarMutation.mutate();
  };

  const startEdit = (label: Label) => {
    setEditingId(label.id);
    setNombre(label.name);
    setColorHex(label.color);
    setFormError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setNombre("");
    setColorHex("#24547A");
    setFormError(null);
  };

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          {t("labelsEyebrow")}
        </p>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">
          {t("labelsHeading")}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("labelsSubheading")}
        </p>
      </div>

      <Card>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-3" noValidate>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {editingId ? t("labelsFormEditTitle") : t("labelsFormCreateTitle")}
            </h2>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
              <div className="space-y-1">
                <label
                  htmlFor="label-name"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  {t("labelsNameLabel")}
                </label>
                <Input
                  id="label-name"
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  placeholder={t("labelsNamePlaceholder")}
                  maxLength={60}
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="label-color"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  {t("labelsColorLabel")}
                </label>
                <input
                  id="label-color"
                  type="color"
                  value={colorHex}
                  onChange={(event) => setColorHex(event.target.value)}
                  aria-describedby="label-color-help"
                  className="h-11 w-full min-w-24 cursor-pointer rounded-md border border-[var(--border)] bg-[var(--card)] p-1 sm:w-24"
                />
              </div>
            </div>
            <p id="label-color-help" className="text-xs text-[var(--text-secondary)]">
              {t("labelsColorHelp")}
            </p>
            {formError ? (
              <p role="alert" className="text-sm font-medium text-[var(--danger)]">
                {formError}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button
                type="submit"
                className="min-h-11"
                disabled={guardarMutation.isPending}
              >
                {guardarMutation.isPending
                  ? editingId
                    ? t("labelsSaving")
                    : t("labelsCreating")
                  : editingId
                    ? t("labelsSaveButton")
                    : t("labelsCreateButton")}
              </Button>
              {editingId ? (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  onClick={cancelEdit}
                >
                  {t("labelsCancelButton")}
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {actionError ? (
        <p role="alert" className="text-sm font-medium text-[var(--danger)]">
          {actionError}
        </p>
      ) : null}

      {etiquetasQuery.isPending ? (
        <Card>
          <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
            {t("labelsLoading")}
          </CardContent>
        </Card>
      ) : etiquetasQuery.isError ? (
        <Card>
          <CardContent className="space-y-3 py-6">
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {t("labelsErrorLoad")}
            </p>
            <Button type="button" variant="outline" onClick={() => etiquetasQuery.refetch()}>
              {t("labelsRetry")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <LabelBoard
          labels={etiquetasQuery.data ?? []}
          onEdit={startEdit}
          onDelete={(label) => eliminarMutation.mutate(label.id)}
          busy={eliminarMutation.isPending || guardarMutation.isPending}
        />
      )}
    </section>
  );
}
