"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { authService } from "@/features/auth/lib/auth-service";
import {
  getConfiguredOAuthProviders,
  getProviderLabel,
  mapToApiProvider,
  startOAuthLink,
  type OAuthProviderKey,
} from "@/features/auth/lib/oauth-providers";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/feedback";

/** Proveedores de acceso de la cuenta: estado y conexión desde la sesión. */
export function ConnectedAccounts() {
  const { t, tf } = useLanguage();
  const [opening, setOpening] = useState<OAuthProviderKey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const linkedQuery = useQuery({
    queryKey: ["identidades"],
    queryFn: () => authService.listLinkedProviders(),
    // Se vuelve del proveedor a esta vista: el estado no puede salir de caché.
    refetchOnMount: "always",
  });

  const connect = async (provider: OAuthProviderKey) => {
    setError(null);
    setOpening(provider);
    try {
      await startOAuthLink(provider);
    } catch (cause) {
      setError(apiErrorMessage(cause, t, "authOauthError"));
      setOpening(null);
    }
  };

  if (linkedQuery.isPending) {
    return (
      <div aria-busy="true" className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }

  if (linkedQuery.isError) {
    return (
      <InlineAlert
        tone="danger"
        action={
          <Button variant="outline" onClick={() => linkedQuery.refetch()}>
            {t("profileViewRetry")}
          </Button>
        }
      >
        {t("profileViewAccountsError")}
      </InlineAlert>
    );
  }

  return (
    <div className="space-y-4">
      <ul
        aria-label={t("profileViewAccountsListLabel")}
        className="divide-y divide-rule rounded-xl border border-border bg-surface"
      >
        {getConfiguredOAuthProviders().map((provider) => {
          const name = getProviderLabel(provider);
          const linked = linkedQuery.data.includes(mapToApiProvider(provider));
          return (
            <li key={provider} className="flex min-h-15 items-center justify-between gap-3 py-2 pl-4 pr-2">
              <span className="text-sm font-medium">{name}</span>
              {linked ? (
                <Badge variant="success" className="mr-2">{t("profileViewAccountsConnected")}</Badge>
              ) : (
                <Button
                  variant="outline"
                  disabled={opening !== null}
                  aria-label={tf("profileViewAccountsConnectLabel", { provider: name })}
                  onClick={() => void connect(provider)}
                >
                  {t(opening === provider ? "profileViewAccountsOpening" : "profileViewAccountsConnect")}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
    </div>
  );
}
