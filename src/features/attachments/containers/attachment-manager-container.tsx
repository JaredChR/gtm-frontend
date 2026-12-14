"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { routes } from "@/config/routes";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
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

export function AttachmentManagerContainer({ taskId }: { taskId?: string }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const adjuntosQuery = useQuery({
    queryKey: ["adjuntos", taskId],
    queryFn: () => attachmentService.list(taskId ?? ""),
    enabled: Boolean(taskId),
  });

  const invalidar = () =>
    queryClient.invalidateQueries({ queryKey: ["adjuntos", taskId] });

  const subirMutation = useMutation({
    mutationFn: (file: File) => attachmentService.upload(taskId ?? "", file),
    onSuccess: async () => {
      setSelectedFile(null);
      setFormError(null);
      setActionError(null);
      if (inputRef.current) inputRef.current.value = "";
      await invalidar();
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : t("attachmentUploadError"));
    },
  });

  const eliminarMutation = useMutation({
    mutationFn: (attachmentId: string) => attachmentService.remove(attachmentId),
    onSuccess: async () => {
      setActionError(null);
      await invalidar();
    },
    onError: (err) => {
      setActionError(
        err instanceof Error ? err.message : t("attachmentDeleteError"),
      );
    },
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile) {
      setFormError(t("attachmentEmpty"));
      return;
    }
    if (selectedFile.size > MAX_SIZE) {
      setFormError(t("attachmentTooLarge"));
      return;
    }
    if (!ALLOWED_EXTENSIONS.has(extensionOf(selectedFile.name))) {
      setFormError(t("attachmentInvalidType"));
      return;
    }
    setFormError(null);
    subirMutation.mutate(selectedFile);
  };

  const onDownload = async (attachment: Attachment) => {
    setActionError(null);
    setDownloadingId(attachment.id);
    try {
      await attachmentService.download(attachment.id, attachment.fileName);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : t("attachmentDownloadError"),
      );
    } finally {
      setDownloadingId(null);
    }
  };

  if (!taskId) {
    return (
      <Card>
        <CardContent className="space-y-2 py-4 text-sm text-[var(--text-secondary)]">
          <p>{t("attachmentSelectTaskHint")}</p>
          <Link
            href={routes.protected.tasks}
            className="inline-flex min-h-10 items-center font-medium text-[var(--accent)] underline"
          >
            {t("attachmentGoToTasks")}
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <Card>
        <CardContent className="space-y-3">
          <form onSubmit={onSubmit} className="space-y-2" noValidate>
            <div className="space-y-1">
              <label
                htmlFor={`attachment-file-${taskId}`}
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                {t("attachmentFileLabel")}
              </label>
              <input
                ref={inputRef}
                id={`attachment-file-${taskId}`}
                type="file"
                accept={ACCEPT_ATTRIBUTE}
                onChange={(event) => {
                  setSelectedFile(event.target.files?.[0] ?? null);
                  setFormError(null);
                }}
                aria-describedby={`attachment-file-help-${taskId}`}
                className="block min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--text-primary)] file:mr-3 file:rounded file:border-0 file:bg-[var(--muted-soft)] file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-[var(--text-primary)]"
              />
              <p id={`attachment-file-help-${taskId}`} className="text-xs text-[var(--text-secondary)]">
                {t("attachmentAcceptedTypes")}
              </p>
            </div>
            {formError ? (
              <p role="alert" className="text-sm font-medium text-[var(--danger)]">
                {formError}
              </p>
            ) : null}
            <Button type="submit" className="min-h-11" disabled={subirMutation.isPending}>
              {subirMutation.isPending
                ? t("attachmentUploading")
                : t("attachmentUploadButton")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <AttachmentList
        attachments={adjuntosQuery.data ?? []}
        loading={adjuntosQuery.isPending}
        error={
          actionError ??
          (adjuntosQuery.isError ? t("attachmentError") : null)
        }
        busy={
          subirMutation.isPending ||
          eliminarMutation.isPending ||
          downloadingId !== null
        }
        downloadingId={downloadingId}
        deletingId={
          eliminarMutation.isPending ? eliminarMutation.variables : null
        }
        onRetry={() => adjuntosQuery.refetch()}
        onDownload={(attachment) => void onDownload(attachment)}
        onDelete={(attachment) => eliminarMutation.mutate(attachment.id)}
      />
    </div>
  );
}
