"use client";

import { useQuery } from "@tanstack/react-query";
import { KeyRound, Link2, MonitorSmartphone, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import { PasswordChangedNotice } from "../components/password-changed-notice";
import { hasConfiguredOAuthProviders } from "@/features/auth/lib/oauth-providers";
import { useLanguage } from "@/providers/language-provider";
import { PageHeader } from "@/shared/layout/page-header";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/feedback";
import { ChangePasswordForm } from "../components/change-password-form";
import { ConnectedAccounts } from "../components/connected-accounts";
import { DeleteAccountForm } from "../components/delete-account-form";
import { ProfileEditForm } from "../components/profile-edit-form";
import { ProfileSummary } from "../components/profile-summary";
import { SessionsPanel } from "../components/sessions-panel";
import { SettingsSection } from "../components/settings-section";
import { profileService } from "../lib/profile-service";

/** Vista «Perfil y seguridad»: identidad, datos, contraseña, sesiones y baja. */
export function ProfileSummaryContainer() {
  const { t } = useLanguage();
  // Tras cambiar la contraseña la API revoca todas las sesiones: la vista deja
  // de consultar datos y solo ofrece volver a iniciar sesión.
  const [passwordChanged, setPasswordChanged] = useState(false);
  const perfilQuery = useQuery({
    queryKey: ["perfil"],
    queryFn: () => profileService.getProfile(),
    enabled: !passwordChanged,
  });

  return (
    <div className="space-y-8">
      <PageHeader page="profile" title={t("profileViewTitle")} description={t("profileViewDescription")} />

      {passwordChanged ? (
        <PasswordChangedNotice />
      ) : perfilQuery.isPending ? (
        <ProfileSkeleton />
      ) : perfilQuery.isError || !perfilQuery.data ? (
        <InlineAlert
          tone="danger"
          action={
            <Button variant="outline" onClick={() => perfilQuery.refetch()}>
              {t("profileViewRetry")}
            </Button>
          }
        >
          {t("profileViewLoadError")}
        </InlineAlert>
      ) : (
        <>
          <ProfileSummary profile={perfilQuery.data} />
          <div className="divide-y divide-rule">
            <SettingsSection
              id="perfil-datos"
              icon={UserRound}
              order={1}
              title={t("profileViewDetailsTitle")}
              description={t("profileViewDetailsDescription")}
            >
              <ProfileEditForm profile={perfilQuery.data} />
            </SettingsSection>
            <SettingsSection
              id="perfil-contrasena"
              icon={KeyRound}
              order={2}
              title={t("profileViewPasswordTitle")}
              description={t("profileViewPasswordDescription")}
            >
              <ChangePasswordForm onChanged={() => setPasswordChanged(true)} />
            </SettingsSection>
            {hasConfiguredOAuthProviders() ? (
              <SettingsSection
                id="perfil-cuentas"
                icon={Link2}
                order={3}
                title={t("profileViewAccountsTitle")}
                description={t("profileViewAccountsDescription")}
              >
                <ConnectedAccounts />
              </SettingsSection>
            ) : null}
            <SettingsSection
              id="perfil-sesiones"
              icon={MonitorSmartphone}
              order={4}
              title={t("profileViewSessionsTitle")}
              description={t("profileViewSessionsDescription")}
            >
              <SessionsPanel />
            </SettingsSection>
            <SettingsSection
              id="perfil-eliminar"
              icon={Trash2}
              order={5}
              tone="danger"
              title={t("profileViewDeleteTitle")}
              description={t("profileViewDeleteDescription")}
            >
              <DeleteAccountForm />
            </SettingsSection>
          </div>
        </>
      )}
    </div>
  );
}

function ProfileSkeleton() {
  const { t } = useLanguage();
  return (
    <div aria-busy="true" className="space-y-8">
      <p role="status" className="sr-only">
        {t("profileViewLoading")}
      </p>
      <div className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4 sm:min-h-56 sm:gap-6 sm:p-6">
        <Skeleton className="size-16 rounded-full sm:size-20" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
        <div className="space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="max-w-xl space-y-4">
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
