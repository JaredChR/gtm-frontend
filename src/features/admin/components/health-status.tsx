"use client";

import { useLanguage } from "@/providers/language-provider";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";

interface HealthStatusProps {
  status: string;
  checkedAt?: string;
  components?: Record<string, string>;
}

function statusColor(status: string) {
  const normalized = status.toUpperCase();
  if (normalized === "UP") return "#16A34A";
  if (normalized === "DOWN" || normalized === "OUT_OF_SERVICE") return "#DC2626";
  return "#D97706";
}

export function HealthStatus({ status, checkedAt, components }: HealthStatusProps) {
  const { t, lang } = useLanguage();
  const locale = lang === "en" ? "en-US" : "es-CR";

  let formattedDate: string | null = null;
  if (checkedAt) {
    const normalized = /[zZ]|[+-]\d{2}:\d{2}$/.test(checkedAt) ? checkedAt : `${checkedAt}Z`;
    const date = new Date(normalized);
    if (!Number.isNaN(date.getTime())) {
      formattedDate = new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "medium",
      }).format(date);
    }
  }

  const componentEntries = Object.entries(components ?? {});

  return (
    <Card>
      <CardHeader>
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">
            {t("adminHealthEyebrow")}
          </p>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t("adminHealthStatus")}
          </h2>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-[var(--text-primary)]">
        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-hidden
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: statusColor(status) }}
          />
          <span className="font-semibold">{status}</span>
          {formattedDate ? (
            <span className="text-xs text-[var(--text-secondary)]">
              {t("adminHealthCheckedAt")}: {formattedDate}
            </span>
          ) : null}
        </div>

        <section className="space-y-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t("adminHealthComponents")}
          </h3>
          {componentEntries.length ? (
            <ul className="space-y-2">
              {componentEntries.map(([name, componentStatus]) => (
                <li
                  key={name}
                  className="flex items-center justify-between rounded-md border border-[var(--border)] px-3 py-2"
                >
                  <span className="font-medium">{name}</span>
                  <span className="inline-flex items-center gap-2 text-xs font-semibold">
                    <span
                      aria-hidden
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: statusColor(componentStatus) }}
                    />
                    {componentStatus}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">
              {t("adminHealthNoComponents")}
            </p>
          )}
        </section>
      </CardContent>
    </Card>
  );
}
