"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Paperclip } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button, buttonClasses } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import type { Attachment } from "@/types/attachment";
import { AttachmentList } from "../components/attachment-list";
import { attachmentService } from "../lib/attachment-service";

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  "pdf",
  "docx",
  "xlsx",
  "pptx",
  "odt",
  "ods",
  "odp",
  "txt",
  "csv",
  "jpg",
  "jpeg",
  "png",
  "webp",
]);
const ACCEPT_ATTRIBUTE =
  ".pdf,.docx,.xlsx,.pptx,.odt,.ods,.odp,.txt,.csv,.jpg,.jpeg,.png,.webp";

function extensionOf(fileName: string) {
  const dot = fileName.lastIndexOf(".");
  if (dot <= 0 || dot === fileName.length - 1) return "";
  return fileName.slice(dot + 1).toLowerCase();
}

/**
 * Archivos de una tarea. La selección se valida antes de confirmar el envío;
 * eliminar pide confirmación porque no se puede deshacer.
 */
export function AttachmentManagerContainer({ taskId }: { taskId: string }) {
  const { t, tf } = useLanguage();
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selected, setSelected] = useState<File | null>(null);
  const clearSelection = () => {
    setSelected(null);
    if (inputRef.current) inputRef.current.value = "";
  };
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Attachment | null>(null);
  const inputId = `attachment-file-${taskId}`;
  const helpId = `attachment-file-help-${taskId}`;

  const adjuntosQuery = useQuery({
    queryKey: ["adjuntos", taskId],
    queryFn: () => attachmentService.list(taskId),
  });

  const invalidar = () =>
    queryClient.invalidateQueries({ queryKey: ["adjuntos", taskId] });
  const messageOf = (err: unknown, fallback: string) =>
    apiErrorMessage(err, t, fallback);

  const subirMutation = useMutation({
    mutationFn: (file: File) => attachmentService.upload(taskId, file),
    onSuccess: async () => {
      clearSelection();
      setFormError(null);
      setActionError(null);
      await invalidar();
    },
    onError: (err) => setFormError(messageOf(err, "attachmentUploadError")),
  });

  const eliminarMutation = useMutation({
    mutationFn: (attachmentId: string) =>
      attachmentService.remove(attachmentId),
    onSuccess: async () => {
      setActionError(null);
      setToDelete(null);
      await invalidar();
    },
    onError: (err) => {
      setToDelete(null);
      setActionError(messageOf(err, "attachmentDeleteError"));
    },
  });

  const onFileChosen = (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_SIZE) {
      setFormError(t("attachmentTooLarge"));
    } else if (!ALLOWED_EXTENSIONS.has(extensionOf(file.name))) {
      setFormError(t("attachmentInvalidType"));
    } else {
      setFormError(null);
      setSelected(file);
      return;
    }
    clearSelection();
  };

  const onDownload = async (attachment: Attachment) => {
    setActionError(null);
    setDownloadingId(attachment.id);
    try {
      await attachmentService.download(attachment.id, attachment.fileName);
    } catch (err) {
      setActionError(messageOf(err, "attachmentDownloadError"));
    } finally {
      setDownloadingId(null);
    }
  };

  const uploading = subirMutation.isPending;

  return (
    <section aria-labelledby={`adjuntos-${taskId}`} className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-0.5">
          <h2 id={`adjuntos-${taskId}`} className="text-base font-semibold">
            {t("attachmentSectionTitle")}
          </h2>
          <p id={helpId} className="text-xs text-muted">
            {t("attachmentAcceptedTypes")}
          </p>
        </div>
        <div>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={ACCEPT_ATTRIBUTE}
            disabled={uploading}
            aria-describedby={helpId}
            onChange={(event) => onFileChosen(event.target.files?.[0])}
            className="peer sr-only"
          />
          <label
            htmlFor={inputId}
            className={cn(
              buttonClasses("outline", "md"),
              "cursor-pointer peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
              uploading && "cursor-wait opacity-60",
            )}
          >
            <Paperclip aria-hidden className="size-4" />
            {t("attachmentAttachFile")}
          </label>
        </div>
      </div>

      {selected ? (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-muted-soft p-3">
          <span className="min-w-0 flex-auto text-sm wrap-anywhere">
            {selected.name}
          </span>
          <Button
            variant="ghost"
            disabled={uploading}
            onClick={() => {
              clearSelection();
              setFormError(null);
            }}
          >
            {t("shellCancel")}
          </Button>
          <Button
            variant="outline"
            disabled={uploading}
            onClick={() => subirMutation.mutate(selected)}
          >
            {t(uploading ? "attachmentUploading" : "attachmentUploadButton")}
          </Button>
        </div>
      ) : null}
      <div aria-live="polite" className="sr-only">
        {uploading ? t("attachmentUploading") : null}
      </div>
      {formError ? <InlineAlert tone="danger">{formError}</InlineAlert> : null}

      <AttachmentList
        attachments={adjuntosQuery.data ?? []}
        loading={adjuntosQuery.isPending}
        error={
          actionError ?? (adjuntosQuery.isError ? t("attachmentError") : null)
        }
        busy={uploading || eliminarMutation.isPending || downloadingId !== null}
        downloadingId={downloadingId}
        onRetry={() => adjuntosQuery.refetch()}
        onDownload={(attachment) => void onDownload(attachment)}
        onDelete={setToDelete}
      />

      <ConfirmDialog
        open={toDelete !== null}
        title={t("attachmentDeleteConfirmTitle")}
        description={
          toDelete
            ? tf("attachmentDeleteConfirmBody", { name: toDelete.fileName })
            : ""
        }
        confirmLabel={t("attachmentDeleteConfirmAction")}
        cancelLabel={t("shellCancel")}
        closeLabel={t("shellClose")}
        busy={eliminarMutation.isPending}
        onConfirm={() => toDelete && eliminarMutation.mutate(toDelete.id)}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
