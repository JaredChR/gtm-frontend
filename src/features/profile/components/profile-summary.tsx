import { Monogram } from "@/shared/ui/monogram";
import type { UserProfile } from "@/types/user";

interface ProfileSummaryProps {
  profile: UserProfile;
}

/** Ficha de identidad: monograma, nombre visible y correo de la cuenta. */
export function ProfileSummary({ profile }: ProfileSummaryProps) {
  return (
    <div className="relative flex items-center gap-4 overflow-hidden rounded-lg border border-border border-l-4 border-l-secondary bg-surface p-4 sm:p-6">
      <div aria-hidden className="agenda-paper absolute inset-y-0 right-0 hidden w-1/4 bg-secondary-soft sm:block">
        <span className="absolute right-6 top-0 h-12 w-6 bg-accent [clip-path:polygon(0_0,100%_0,100%_100%,50%_80%,0_100%)]" />
      </div>
      <Monogram name={profile.displayName} email={profile.email} size="lg" />
      <div className="min-w-0 sm:mr-[26%]">
        <p className="text-xl font-semibold leading-snug tracking-tight wrap-anywhere">{profile.displayName}</p>
        <p className="text-sm text-muted wrap-anywhere">{profile.email}</p>
      </div>
    </div>
  );
}
