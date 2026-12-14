"use client";

import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { Attachment } from "@/types/attachment";

interface AttachmentListProps {
  attachments: Attachment[];
  loading?: boolean;
  error?: string | null;
  busy?: boolean;
  downloadingId?: string | null;
  deletingId?: string | null;
  onRetry?: () => void;
  onDownload: (attachment: Attachment) => void;
  onDelete: (attachment: Attachment) => void;
}

function formatSize(bytes?: number) {
  if (!bytes) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function AttachmentList({
  attachments,
  loading,
  error,
  busy,
  downloadingId,
  deletingId,
  onRetry,
  onDownload,
  onDelete,
}: AttachmentListProps) {
  const { t } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
          {t("attachmentSectionTitle")}
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("attachmentSectionDescription")}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <p className="text-sm text-[var(--text-secondary)]">
            {t("attachmentLoading")}
          </p>
        ) : error && !attachments.length ? (
          <div className="space-y-2">
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {error}
            </p>
            {onRetry ? (
              <Button type="button" variant="outline" onClick={onRetry}>
                {t("attachmentRetry")}
              </Button>
            ) : null}
          </div>
        ) : attachments.length ? (
          <ul className="space-y-2">
            {attachments.map((file) => (
              <li
                key={file.id}
                className="flex flex-col gap-2 rounded-md border border-[var(--border)] px-3 py-2 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-medium text-[var(--text-primary)]">
                    {file.fileName}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {file.contentType ?? ""}
                    {file.sizeBytes ? ` · ${formatSize(file.sizeBytes)}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-10"
                    disabled={busy}
                    onClick={() => onDownload(file)}
                  >
                    {downloadingId === file.id
                      ? t("attachmentDownloading")
                      : t("attachmentDownload")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-10"
                    disabled={busy}
                    onClick={() => onDelete(file)}
                  >
                    {deletingId === file.id
                      ? t("attachmentDeleting")
                      : t("attachmentDelete")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">
            {t("attachmentEmpty")}
          </p>
        )}
        {error && attachments.length ? (
          <p role="alert" className="text-sm font-medium text-[var(--danger)]">
            {error}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
