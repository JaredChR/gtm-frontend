"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { routes } from "@/config/routes";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { HealthStatus } from "../components/health-status";
import { adminService } from "../lib/admin-service";

export function HealthStatusContainer() {
  const { t } = useLanguage();
  const { session, isLoading } = useAuth();
  const isAdmin = session.user?.roles?.includes("ADMIN") ?? false;

  const healthQuery = useQuery({
    queryKey: ["admin", "health"],
    queryFn: () => adminService.getHealth(),
    enabled: !isLoading && isAdmin,
    retry: false,
  });

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          {t("adminHealthEyebrow")}
        </p>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">
          {t("adminHealthTitle")}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("adminHealthDescription")}
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
            {t("adminHealthLoading")}
          </CardContent>
        </Card>
      ) : !isAdmin ? (
        <Card>
          <CardContent className="space-y-3 py-6">
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {t("adminHealthForbiddenTitle")}
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              {t("adminHealthForbiddenHint")}
            </p>
            <Link
              href={routes.protected.dashboard}
              className="inline-flex min-h-10 items-center text-sm font-medium text-[var(--accent)] underline"
            >
              {t("adminHealthGoHome")}
            </Link>
          </CardContent>
        </Card>
      ) : healthQuery.isPending ? (
        <Card>
          <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
            {t("adminHealthLoading")}
          </CardContent>
        </Card>
      ) : healthQuery.isError || !healthQuery.data ? (
        <Card>
          <CardContent className="space-y-3 py-6">
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {t("adminHealthError")}
            </p>
            <Button type="button" variant="outline" onClick={() => healthQuery.refetch()}>
              {t("adminHealthRetry")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <HealthStatus
          status={healthQuery.data.status}
          checkedAt={healthQuery.data.checkedAt}
          components={healthQuery.data.components}
        />
      )}
    </section>
  );
}
