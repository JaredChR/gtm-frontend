"use client";

import { Download, FileText, Image as ImageIcon, Sheet, Trash2 } from "lucide-react";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/feedback";
import type { Attachment } from "@/types/attachment";

interface AttachmentListProps {
  attachments: Attachment[];
  loading?: boolean;
  error?: string | null;
  busy?: boolean;
  downloadingId?: string | null;
  onRetry?: () => void;
  onDownload: (attachment: Attachment) => void;
  onDelete: (attachment: Attachment) => void;
}

function formatSize(bytes: number | undefined, locale: string) {
  if (!bytes) return null;
  const units = [
    { limit: 1024, unit: "byte", value: bytes },
    { limit: 1024 * 1024, unit: "kilobyte", value: bytes / 1024 },
    { limit: Infinity, unit: "megabyte", value: bytes / 1024 / 1024 },
  ];
  const { unit, value } = units.find((entry) => bytes < entry.limit)!;
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit,
    unitDisplay: "short",
    maximumFractionDigits: unit === "byte" ? 0 : 1,
  }).format(value);
}

function iconFor(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "webp"].includes(ext)) return ImageIcon;
  if (["xlsx", "ods", "csv"].includes(ext)) return Sheet;
  return FileText;
}

/** Archivos como filas con reglas: tipo, nombre, tamaño y acciones con nombre accesible. */
export function AttachmentList({
  attachments,
  loading,
  error,
  busy,
  downloadingId,
  onRetry,
  onDownload,
  onDelete,
}: AttachmentListProps) {
  const { t, tf, locale } = useLanguage();

  if (loading) {
    return (
      <div aria-busy="true">
        <span className="sr-only">{t("attachmentLoading")}</span>
        <Skeleton className="h-14 w-full rounded-xl" />
      </div>
    );
  }

  if (error && !attachments.length) {
    return (
      <InlineAlert
        tone="danger"
        action={
          onRetry ? (
            <Button variant="outline" size="sm" onClick={onRetry}>
              {t("attachmentRetry")}
            </Button>
          ) : null
        }
      >
        {error}
      </InlineAlert>
    );
  }

  return (
    <div className="space-y-2">
      {attachments.length ? (
        <ul className="divide-y divide-rule rounded-xl border border-border bg-surface">
          {attachments.map((file) => {
            const Icon = iconFor(file.fileName);
            const size = formatSize(file.sizeBytes, locale);
            return (
              <li key={file.id} className="flex items-center gap-3 py-1.5 pr-1.5 pl-3">
                <Icon aria-hidden className="size-5 shrink-0 text-subtle" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" title={file.fileName}>
                    {file.fileName}
                  </p>
                  {size ? <p className="text-xs tabular-nums text-muted">{size}</p> : null}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onDownload(file)}
                  aria-label={
                    downloadingId === file.id
                      ? t("attachmentDownloading")
                      : tf("attachmentDownloadNamed", { name: file.fileName })
                  }
                  title={t("attachmentDownload")}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-muted-soft hover:text-foreground disabled:opacity-60"
                >
                  <Download aria-hidden className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onDelete(file)}
                  aria-label={tf("attachmentDeleteNamed", { name: file.fileName })}
                  title={t("attachmentDelete")}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-subtle transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-60"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-border-strong/60 px-4 py-5 text-center text-sm text-muted">
          {t("attachmentEmptyHint")}
        </p>
      )}
      {error && attachments.length ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
    </div>
  );
}
