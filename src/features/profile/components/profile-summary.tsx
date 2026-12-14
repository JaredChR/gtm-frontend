"use client";

import { useLanguage } from "@/providers/language-provider";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import type { UserProfile } from "@/types/user";

interface ProfileSummaryProps {
  profile: UserProfile;
}

export function ProfileSummary({ profile }: ProfileSummaryProps) {
  const { t } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">
            {t("profileEyebrow")}
          </p>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            {t("profileSummaryTitle")}
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            {t("profileSummaryDescription")}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-[var(--text-primary)]">
        <div className="grid gap-1">
          <span className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">
            {t("profileDisplayNameLabel")}
          </span>
          <span className="font-medium">{profile.displayName}</span>
        </div>
        <div className="grid gap-1">
          <span className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">
            {t("profileEmail")}
          </span>
          <span className="font-medium">{profile.email}</span>
        </div>
        <div className="grid gap-1">
          <span className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">
            {t("profileTimezone")}
          </span>
          <span className="font-medium">
            {profile.timezone ?? t("profileTimezoneUnset")}
          </span>
        </div>
        <div className="grid gap-1">
          <span className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">
            {t("profileRoles")}
          </span>
          <span className="font-medium">
            {(profile.roles ?? ["USER"]).join(", ")}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
