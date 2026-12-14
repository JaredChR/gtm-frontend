"use client";

import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { ChangePasswordForm } from "../components/change-password-form";
import { DeleteAccountForm } from "../components/delete-account-form";
import { ProfileEditForm } from "../components/profile-edit-form";
import { ProfileSummary } from "../components/profile-summary";
import { SessionsPanel } from "../components/sessions-panel";
import { profileService } from "../lib/profile-service";

export function ProfileSummaryContainer() {
  const { t } = useLanguage();
  const perfilQuery = useQuery({
    queryKey: ["perfil"],
    queryFn: () => profileService.getProfile(),
  });

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          {t("profileEyebrow")}
        </p>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">
          {t("profileHeading")}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("profileSubheading")}
        </p>
      </div>

      {perfilQuery.isPending ? (
        <Card>
          <CardContent className="py-6 text-sm text-[var(--text-secondary)]">
            {t("profileLoading")}
          </CardContent>
        </Card>
      ) : perfilQuery.isError || !perfilQuery.data ? (
        <Card>
          <CardContent className="space-y-3 py-6">
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {t("profileLoadError")}
            </p>
            <Button type="button" variant="outline" onClick={() => perfilQuery.refetch()}>
              {t("profileRetry")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <ProfileSummary profile={perfilQuery.data} />
          <ProfileEditForm profile={perfilQuery.data} />
          <ChangePasswordForm />
          <SessionsPanel />
          <DeleteAccountForm />
        </>
      )}
    </section>
  );
}
