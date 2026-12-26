"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { routes } from "@/config/routes";
import { PasswordChangedNotice } from "@/features/profile/components/password-changed-notice";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { Logo } from "@/shared/brand/logo";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/feedback";

export function SessionGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, sessionCheck } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    if (sessionCheck === "unauthorized") {
      const { pathname, search } = window.location;
      router.replace(`${routes.public.login}?redirect=${encodeURIComponent(pathname + search)}`);
    }
  }, [router, sessionCheck]);

  if (isAuthenticated) return children;
  if (sessionCheck === "passwordChanged") {
    return (
      <div className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-foreground">
        <main className="w-full max-w-xl space-y-8">
          <Logo tagline={t("shellTagline")} />
          <PasswordChangedNotice />
        </main>
      </div>
    );
  }
  if (sessionCheck === "unavailable") {
    return (
      <div className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-foreground">
        <main className="w-full max-w-md space-y-5">
          <Logo tagline={t("shellTagline")} />
          <InlineAlert tone="danger">{t("shellSessionUnavailable")}</InlineAlert>
          <Button onClick={() => window.location.reload()}>{t("shellRetrySession")}</Button>
        </main>
      </div>
    );
  }
  return (
    <div className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-foreground">
      <div role="status" aria-live="polite" className="w-full max-w-sm space-y-6">
        <Logo tagline={t("shellTagline")} />
        <div className="space-y-2">
          <p className="font-medium">{t("shellCheckingSession")}</p>
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    </div>
  );
}
