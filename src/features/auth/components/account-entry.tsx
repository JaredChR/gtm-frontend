import Link from "next/link";
import type { ReactNode } from "react";
import { routes } from "@/config/routes";
import { useLanguage } from "@/providers/language-provider";
import { PaperPlane, StudyBreak } from "@/shared/brand/sketches";
import { hasConfiguredOAuthProviders } from "../lib/oauth-providers";
import { AccountLayout } from "./account-layout";
import { AuthDivider } from "./auth-divider";
import { OAuthButtons } from "./oauth-buttons";

interface AccountEntryProps {
  mode: "login" | "register";
  error: string | null;
  onError: (message: string | null) => void;
  children: ReactNode;
}

export function AccountEntry({ mode, error, onError, children }: AccountEntryProps) {
  const { t } = useLanguage();
  const login = mode === "login";

  return (
    <AccountLayout
      sketch={login ? StudyBreak : PaperPlane}
      title={t(login ? "authLoginTitle" : "authRegisterTitle")}
      description={t(login ? "authLoginDescription" : "authRegisterDescription")}
    >
      {hasConfiguredOAuthProviders() && (
        <>
          <OAuthButtons
            onError={onError}
            labels={{
              continueWithGoogle: t("authContinueWithGoogle"),
              openingGoogle: t("authOpeningGoogle"),
              continueWithGitHub: t("authContinueWithGitHub"),
              openingGitHub: t("authOpeningGitHub"),
              oauthError: t("authOauthError"),
            }}
          />
          <AuthDivider label={t(login ? "authOrLoginWith" : "authOrRegisterWith")} />
        </>
      )}
      {children}
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-danger-soft p-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <p className="mt-6 text-center text-sm text-muted">
        {t(login ? "authNoAccount" : "authAlreadyHaveAccount")}{" "}
        <Link
          href={login ? routes.public.register : routes.public.login}
          className="inline-flex min-h-11 items-center font-semibold text-accent underline-offset-4 hover:underline"
        >
          {t(login ? "authCreateAccount" : "authLoginTitle")}
        </Link>
      </p>
    </AccountLayout>
  );
}
