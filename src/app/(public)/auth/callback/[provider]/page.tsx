"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AccountLayout } from "@/features/auth/components/account-layout";
import {
  getProviderLabel,
  isOAuthProvider,
  mapToApiProvider,
  startOAuthFlow,
  startOAuthLink,
  type OAuthProviderKey,
} from "@/features/auth/lib/oauth-providers";
import { authService } from "@/features/auth/lib/auth-service";
import { routes } from "@/config/routes";
import { apiErrorKey } from "@/lib/translate-api-error";
import { PaperPlane } from "@/shared/brand/sketches";
import { InlineAlert } from "@/shared/ui/alert";
import { Button, buttonClasses } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/feedback";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";

type Status = "processing" | "success" | "error";

export default function OAuthCallbackPage() {
  const params = useParams<{ provider: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { session, setSession } = useAuth();
  const { t } = useLanguage();
  const providerParam = useMemo(
    () => (Array.isArray(params.provider) ? params.provider[0] : params.provider),
    [params.provider],
  );
  const provider = isOAuthProvider(providerParam) ? providerParam : null;

  // Claves de catálogo, no textos: el idioma puede cambiar después. Y nunca
  // `error_description`, que cualquiera puede escribir en el enlace.
  const validationError = useMemo(() => {
    if (!provider) return "authProviderNotSupported";
    if (searchParams.get("error")) return "authProviderCancelled";
    if (!searchParams.get("code")) return "authNoAuthCode";
    if (!searchParams.get("state")) return "authOAuthStateInvalid";
    return null;
  }, [provider, searchParams]);

  const [status, setStatus] = useState<Status>(
    validationError ? "error" : "processing",
  );
  const [messageKey, setMessageKey] = useState(
    validationError ?? "authCallbackChecking",
  );
  const hasExchangedCode = useRef(false);
  const [linked, setLinked] = useState(false);
  // Con una sesión abierta, este callback conecta un proveedor en vez de iniciar sesión.
  const linking = linked || Boolean(session.user);

  useEffect(() => {
    if (!provider || validationError) {
      return;
    }

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    if (!code || !state) {
      return;
    }

    // Evitar intercambiar el código más de una vez (ej: React StrictMode)
    if (hasExchangedCode.current) {
      return;
    }
    hasExchangedCode.current = true;

    const exchangeCode = async () => {
      try {
        // Antes de completar: además renueva un acceso caducado durante el
        // consentimiento, sin lo cual la API rechazaría la vinculación.
        const previous = await authService.getSession().catch(() => null);
        const user = await authService.completeOAuth(
          mapToApiProvider(provider),
          code,
          state,
        );
        setLinked(previous !== null);
        setSession(user);
        setStatus("success");
        setMessageKey(previous ? "authLinkSuccess" : "authSuccess");
        router.replace(previous ? routes.protected.profile : routes.protected.dashboard);
      } catch (error) {
        setStatus("error");
        setMessageKey(apiErrorKey(error) ?? "authCouldNotComplete");
      }
    };

    void exchangeCode();
  }, [provider, router, searchParams, setSession, validationError]);

  // Tras un inicio de sesión también hay usuario: el éxito se decide con `linked`.
  const title =
    status === "error"
      ? t(linking ? "authLinkErrorTitle" : "authCallbackErrorTitle")
      : status === "success"
        ? t(linked ? "authLinkSuccessTitle" : "authCallbackSuccessTitle")
        : provider
          ? `${t("authConnectingWith")} ${getProviderLabel(provider)}`
          : t("authAuthError");
  const description =
    status === "error"
      ? t(linking ? "authLinkErrorDescription" : "authCallbackErrorDescription")
      : status === "success"
        ? t(linked ? "authLinkSuccessDescription" : "authCallbackSuccessDescription")
        : t("authCallbackProcessingDescription");

  const retry = async (providerKey: OAuthProviderKey) => {
    setStatus("processing");
    setMessageKey("authCallbackChecking");
    try {
      await (linking ? startOAuthLink : startOAuthFlow)(providerKey);
    } catch (error) {
      setStatus("error");
      setMessageKey(apiErrorKey(error) ?? "authOauthError");
    }
  };

  const message = t(messageKey);

  return (
    <AccountLayout sketch={PaperPlane} title={title} description={description}>
      {status === "processing" ? (
        <div role="status" aria-live="polite" aria-busy="true" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary-soft text-secondary">
              <LoaderCircle aria-hidden className="size-5 motion-safe:animate-spin" />
            </span>
            <p className="font-medium text-foreground">{message}</p>
          </div>
          <div aria-hidden className="space-y-2">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ) : status === "success" ? (
        <InlineAlert tone="success">{message}</InlineAlert>
      ) : (
        <div className="space-y-5">
          <InlineAlert tone="danger">{message}</InlineAlert>
          <div className="flex flex-col gap-3 sm:flex-row">
            {provider ? (
              <Button size="lg" onClick={() => void retry(provider)}>
                {t("authRetry")}
              </Button>
            ) : null}
            <Link
              href={linking ? routes.protected.profile : routes.public.login}
              className={buttonClasses(provider ? "outline" : "primary", "lg")}
            >
              {t(linking ? "authBackToProfile" : "authGoToLogin")}
            </Link>
          </div>
        </div>
      )}
    </AccountLayout>
  );
}
