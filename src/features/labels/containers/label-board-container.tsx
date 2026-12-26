"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { invalidateTaskViews, taskKeys } from "@/features/tasks/lib/task-queries";
import { taskService, type TaskFilters } from "@/features/tasks/lib/task-service";
import { ApiClientError } from "@/lib/api-client";
import { useLanguage } from "@/providers/language-provider";
import { PageHeader } from "@/shared/layout/page-header";
import { InlineAlert, type AlertTone } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Dialog } from "@/shared/ui/dialog";
import { EmptyState } from "@/shared/ui/feedback";
import type { Label } from "@/types/label";
import { LabelBoard, LabelBoardSkeleton, SubjectTabsSketch } from "../components/label-board";
import { LabelForm } from "../components/label-form";
import { labelErrorText } from "../lib/label-errors";
import { countPendingByLabel, pickDefaultColor } from "../lib/label-palette";
import { labelService, type GuardarEtiquetaInput } from "../lib/label-service";

/**
 * Una sola petición (máximo de página de la API) para contar pendientes por
 * materia, en lugar de una por materia. Si hay más pendientes de los que caben,
 * el recuento sería parcial y se omite.
 */
const PENDING_FILTERS: TaskFilters = { estado: "PENDIENTE", size: 100, sortBy: "createdAt", direction: "DESC" };
const PENDING_KEY = taskKeys.list({ ...PENDING_FILTERS, vista: "materias" });
const LIST_HEADING_ID = "materias-lista";

type Editor = { mode: "create" } | { mode: "edit"; label: Label };
interface Notice {
  tone: AlertTone;
  text: string;
}

export function LabelBoardContainer() {
  const { t, tf } = useLanguage();
  const queryClient = useQueryClient();
  const [editor, setEditor] = useState<Editor | null>(null);
  const [toDelete, setToDelete] = useState<Label | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusHeadingRef = useRef(false);

  // Tras eliminar, la fila (y su botón) desaparece: el foco pasa al encabezado
  // de la lista una vez cerrado el diálogo, que de otro modo lo dejaría en <body>.
  useEffect(() => {
    if (!focusHeadingRef.current || toDelete) return;
    focusHeadingRef.current = false;
    const frame = requestAnimationFrame(() => headingRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [toDelete]);

  const labelsQuery = useQuery({ queryKey: ["etiquetas"], queryFn: () => labelService.list() });
  const labels = useMemo(() => labelsQuery.data ?? [], [labelsQuery.data]);
  const pendingQuery = useQuery({
    queryKey: PENDING_KEY,
    queryFn: () => taskService.listPage(PENDING_FILTERS),
    enabled: labels.length > 0,
  });
  const pendingCounts = pendingQuery.data?.last ? countPendingByLabel(pendingQuery.data.items) : null;

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ["etiquetas"] });
    await invalidateTaskViews(queryClient);
  };

  const saveMutation = useMutation({
    mutationFn: ({ id, input }: { id?: string; input: GuardarEtiquetaInput }) =>
      id ? labelService.update(id, input) : labelService.create(input),
  });

  const deleteMutation = useMutation({
    mutationFn: (label: Label) => labelService.remove(label.id),
    onSuccess: async (_data, label) => {
      focusHeadingRef.current = true;
      setToDelete(null);
      setNotice({ tone: "success", text: tf("labelsViewDeletedNotice", { name: label.name }) });
      await invalidate();
    },
    onError: async (error, label) => {
      // Si ya no existía (otra pestaña o dispositivo), su fila desaparecerá al
      // recargar: el foco pasa al encabezado como tras un borrado correcto.
      const gone = error instanceof ApiClientError && error.status === 404;
      focusHeadingRef.current = gone;
      setToDelete(null);
      setNotice(
        gone
          ? { tone: "info", text: tf("labelsViewDeleteGone", { name: label.name }) }
          : { tone: "danger", text: labelErrorText(error, t, tf("labelsViewDeleteError", { name: label.name })) },
      );
      // La lista pudo cambiar en otra sesión: se vuelve a consultar en ambos casos.
      await invalidate();
    },
  });

  const editingId = editor?.mode === "edit" ? editor.label.id : undefined;
  const takenNames = labels.filter((label) => label.id !== editingId).map((label) => label.name);

  const save = async (input: GuardarEtiquetaInput) => {
    const saved = await saveMutation.mutateAsync({ id: editingId, input });
    setEditor(null);
    setNotice({
      tone: "success",
      text: tf(editingId ? "labelsViewUpdatedNotice" : "labelsViewCreatedNotice", { name: saved.name }),
    });
    await invalidate();
  };

  const openCreate = () => {
    setNotice(null);
    setEditor({ mode: "create" });
  };

  const newButton = (
    <Button onClick={openCreate}>
      <Plus aria-hidden className="size-4" />
      {t("labelsViewNew")}
    </Button>
  );
  const isEmpty = labelsQuery.isSuccess && labels.length === 0;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        page="labels"
        title={t("labelsViewTitle")}
        description={t("labelsViewDescription")}
        actions={isEmpty ? undefined : newButton}
      />

      <div aria-live="polite" aria-atomic="true">
        {notice ? (
          <InlineAlert tone={notice.tone} announce={false}>
            {notice.text}
          </InlineAlert>
        ) : null}
      </div>

      <section aria-labelledby={LIST_HEADING_ID} className="space-y-3">
        <h2 id={LIST_HEADING_ID} ref={headingRef} tabIndex={-1} className="text-lg font-semibold focus:outline-none">
          {t("labelsViewListTitle")}
        </h2>
        {labelsQuery.isError ? (
          <InlineAlert
            tone="danger"
            action={
              <Button variant="outline" size="sm" onClick={() => labelsQuery.refetch()}>
                {t("labelsViewRetry")}
              </Button>
            }
          >
            {t("labelsViewLoadError")}
          </InlineAlert>
        ) : null}
        {/* Una recarga fallida no oculta las materias ya cargadas. */}
        {labelsQuery.isError && !labelsQuery.data ? null : (
          <div className="rounded-xl border border-border bg-surface" aria-busy={labelsQuery.isPending || undefined}>
            {labelsQuery.isPending ? (
              <>
                <p role="status" className="sr-only">
                  {t("labelsViewLoading")}
                </p>
                <LabelBoardSkeleton />
              </>
            ) : isEmpty ? (
              <EmptyState
                className="px-5 py-8"
                icon={<SubjectTabsSketch />}
                title={t("labelsViewEmptyTitle")}
                description={t("labelsViewEmptyDescription")}
                action={newButton}
              />
            ) : (
              <LabelBoard
                labels={labels}
                pendingCounts={pendingCounts}
                labelledBy={LIST_HEADING_ID}
                onEdit={(label) => {
                  setNotice(null);
                  setEditor({ mode: "edit", label });
                }}
                onDelete={(label) => {
                  setNotice(null);
                  setToDelete(label);
                }}
              />
            )}
          </div>
        )}
      </section>

      <Dialog
        open={editor !== null}
        onClose={() => setEditor(null)}
        title={t(editor?.mode === "edit" ? "labelsViewDialogEditTitle" : "labelsViewDialogCreateTitle")}
        description={t("labelsViewDialogDescription")}
        closeLabel={t("labelsViewClose")}
      >
        {editor ? (
          <LabelForm
            key={editingId ?? "new"}
            label={editor.mode === "edit" ? editor.label : undefined}
            defaultColor={pickDefaultColor(labels.map((label) => label.color))}
            takenNames={takenNames}
            onSubmit={save}
            onCancel={() => setEditor(null)}
          />
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={toDelete !== null}
        title={tf("labelsViewConfirmTitle", { name: toDelete?.name ?? "" })}
        description={t("labelsViewConfirmDescription")}
        confirmLabel={t("labelsViewConfirmAction")}
        cancelLabel={t("labelsViewCancel")}
        closeLabel={t("labelsViewClose")}
        busy={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
