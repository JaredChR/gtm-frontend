"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { routes } from "@/config/routes";
import { translateApiError } from "@/lib/translate-api-error";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { profileService } from "../lib/profile-service";

function formatDate(value: string, lang: "es" | "en") {
  const normalized = /[zZ]|[+-]\d{2}:\d{2}$/.test(value) ? value : `${value}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(lang === "es" ? "es-CR" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function SessionsPanel() {
  const { t, lang } = useLanguage();
  const { logout } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sessionsQuery = useQuery({
    queryKey: ["sesiones"],
    queryFn: () => profileService.listSessions(),
  });

  const revokeMutation = useMutation({
    mutationFn: (sessionId: number) => profileService.revokeSession(sessionId),
    onSuccess: async (_data, sessionId) => {
      setError(null);
      const wasCurrent = sessionsQuery.data?.some(
        (session) => session.id === sessionId && session.actual,
      );
      if (wasCurrent) {
        await logout();
        router.replace(routes.public.login);
        return;
      }
      setMessage(t("profileSessionsRevokeSuccess"));
      await queryClient.invalidateQueries({ queryKey: ["sesiones"] });
    },
    onError: (err) => {
      setMessage(null);
      setError(
        err instanceof Error
          ? translateApiError(err.message, t)
          : t("profileSessionsRevokeError"),
      );
    },
  });

  const revokeAllMutation = useMutation({
    mutationFn: () => profileService.revokeAllSessions(),
    onSuccess: async () => {
      setError(null);
      setMessage(t("profileSessionsRevokeAllSuccess"));
      await logout();
      router.replace(routes.public.login);
    },
    onError: (err) => {
      setMessage(null);
      setError(
        err instanceof Error
          ? translateApiError(err.message, t)
          : t("profileSessionsRevokeError"),
      );
    },
  });

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
          {t("profileSessionsTitle")}
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("profileSessionsDescription")}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {sessionsQuery.isPending ? (
          <p className="text-sm text-[var(--text-secondary)]">
            {t("profileSessionsLoading")}
          </p>
        ) : sessionsQuery.isError ? (
          <div className="space-y-2">
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {t("profileSessionsError")}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => sessionsQuery.refetch()}
            >
              {t("profileRetry")}
            </Button>
          </div>
        ) : !sessionsQuery.data.length ? (
          <p className="text-sm text-[var(--text-secondary)]">
            {t("profileSessionsEmpty")}
          </p>
        ) : (
          <ul className="space-y-2">
            {sessionsQuery.data.map((session) => (
              <li
                key={session.id}
                className="flex flex-col gap-2 rounded-md border border-[var(--border)] p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 text-sm text-[var(--text-primary)]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">
                      {t("profileSessionsCreated")}:{" "}
                      {formatDate(session.creadaEn, lang)}
                    </span>
                    {session.actual ? (
                      <Badge variant="info">{t("profileSessionsCurrent")}</Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {t("profileSessionsExpires")}:{" "}
                    {formatDate(session.expiraEn, lang)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-10"
                  disabled={revokeMutation.isPending}
                  onClick={() => revokeMutation.mutate(session.id)}
                >
                  {revokeMutation.isPending && revokeMutation.variables === session.id
                    ? t("profileSessionsRevoking")
                    : t("profileSessionsRevoke")}
                </Button>
              </li>
            ))}
          </ul>
        )}
        {message ? (
          <p role="status" className="text-sm font-medium text-[var(--success)]">
            {message}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm font-medium text-[var(--danger)]">
            {error}
          </p>
        ) : null}
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={revokeAllMutation.isPending}
          onClick={() => revokeAllMutation.mutate()}
        >
          {revokeAllMutation.isPending
            ? t("profileSessionsRevokeAllLoading")
            : t("profileSessionsRevokeAll")}
        </Button>
      </CardContent>
    </Card>
  );
}
