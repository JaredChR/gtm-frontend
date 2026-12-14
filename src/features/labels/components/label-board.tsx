"use client";

import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { Label } from "@/types/label";

interface LabelBoardProps {
  labels: Label[];
  onEdit?: (label: Label) => void;
  onDelete?: (label: Label) => void;
  busy?: boolean;
}

export function LabelBoard({ labels, onEdit, onDelete, busy }: LabelBoardProps) {
  const { t } = useLanguage();

  if (!labels.length) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
          {t("labelsEmpty")}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {labels.map((label) => (
        <Card key={label.id}>
          <CardHeader className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">
                {t("labelsEyebrow")}
              </p>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                {label.name}
              </h3>
            </div>
            <span
              aria-hidden
              className="h-8 w-8 rounded-full border border-[var(--border)]"
              style={{ backgroundColor: label.color }}
            />
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {onEdit ? (
              <Button
                type="button"
                variant="outline"
                className="min-h-10"
                disabled={busy}
                onClick={() => onEdit(label)}
              >
                {t("labelsEditButton")}
              </Button>
            ) : null}
            {onDelete ? (
              <Button
                type="button"
                variant="ghost"
                className="min-h-10"
                disabled={busy}
                onClick={() => onDelete(label)}
              >
                {t("labelsDeleteButton")}
              </Button>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
