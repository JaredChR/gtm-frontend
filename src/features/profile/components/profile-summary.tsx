import { KeyRound, Link2, MonitorSmartphone, Trash2, UserRound } from "lucide-react";
import { hasConfiguredOAuthProviders } from "@/features/auth/lib/oauth-providers";
import { cn } from "@/lib/cn";
import { useInstant } from "@/lib/use-now";
import { useLanguage } from "@/providers/language-provider";
import { Monogram } from "@/shared/ui/monogram";
import type { UserProfile } from "@/types/user";
import { isValidTimeZone, zoneClock, zoneName } from "../lib/timezones";

const SECTIONS = [
  { id: "perfil-datos", label: "profileViewDetailsTitle", Icon: UserRound },
  { id: "perfil-contrasena", label: "profileViewPasswordTitle", Icon: KeyRound },
  { id: "perfil-cuentas", label: "profileViewAccountsTitle", Icon: Link2 },
  { id: "perfil-sesiones", label: "profileViewSessionsTitle", Icon: MonitorSmartphone },
  { id: "perfil-eliminar", label: "profileViewDeleteTitle", Icon: Trash2 },
];

interface ProfileSummaryProps {
  profile: UserProfile;
}

/** Ficha de identidad: cuenta, hora en su zona e índice de las secciones. */
export function ProfileSummary({ profile }: ProfileSummaryProps) {
  const { t, tf, locale } = useLanguage();
  const now = useInstant();
  const zone = isValidTimeZone(profile.timezone) ? profile.timezone : undefined;
  // Al guardar cambia la clave y la ilustración vuelve a trazarse.
  const revision = `${profile.displayName}|${profile.timezone}`;
  const sections = SECTIONS.filter(({ id }) => id !== "perfil-cuentas" || hasConfiguredOAuthProviders());
  const odd = sections.length % 2 === 1;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface motion-safe:animate-settle">
      <div className="relative flex items-center gap-4 border-l-4 border-l-accent bg-linear-to-r from-surface from-45% to-accent-soft p-4 sm:min-h-44 sm:gap-6 sm:p-6">
        <div key={`monogram-${revision}`} className="relative shrink-0">
          <Monogram name={profile.displayName} email={profile.email} size="lg" className="motion-safe:animate-stamp sm:size-20 sm:text-3xl" />
          <svg aria-hidden viewBox="0 0 100 100" fill="none" className="absolute -inset-2 text-accent">
            <Ink d="M70 9C38-5 4 20 6 53s34 47 63 37 33-50 14-71C74 9 57 4 43 7" delay={120} strokeWidth="2.5" />
          </svg>
        </div>
        <div className="min-w-0 sm:mr-48">
          <p className="text-xl font-semibold leading-snug tracking-tight wrap-anywhere sm:text-2xl">
            {profile.displayName}
          </p>
          <p className="text-sm text-muted wrap-anywhere">{profile.email}</p>
          {zone && now ? (
            <p className="mt-2 flex items-center gap-2 text-sm text-muted tabular-nums">
              <ClockSketch time={zoneClock(zone, now, "en-GB")} />
              {tf("profileViewLocalTime", { time: zoneClock(zone, now, locale), zone: zoneName(zone, t) })}
            </p>
          ) : null}
        </div>
        <SecureAgendaSketch key={revision} />
      </div>
      <nav
        data-profile-index
        aria-label={t("profileViewIndexLabel")}
        className={cn("grid grid-cols-2 gap-px border-t border-border bg-rule", odd ? "md:grid-cols-3 xl:grid-cols-5" : "md:grid-cols-4")}
      >
        {sections.map(({ id, label, Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            className={cn(
              "group/tab flex min-h-12 items-center gap-2 bg-surface px-3 text-sm font-medium transition-colors focus-visible:-outline-offset-2 sm:px-4",
              // Con un número impar, la última celda completa su fila sin dejar huecos.
              odd && "last:col-span-2 xl:last:col-span-1",
              id === "perfil-eliminar"
                ? "text-danger hover:bg-danger-soft"
                : "text-muted hover:bg-muted-soft hover:text-foreground",
            )}
          >
            <Icon
              aria-hidden
              className="size-4 shrink-0 transition-transform duration-200 motion-safe:group-hover/tab:-rotate-8 motion-safe:group-hover/tab:scale-115"
            />
            {t(label)}
          </a>
        ))}
      </nav>
    </div>
  );
}

/** Trazo que se dibuja tras `delay` ms. */
function Ink({ d, delay, className, strokeWidth }: { d: string; delay: number; className?: string; strokeWidth?: string }) {
  return (
    <path
      d={d}
      pathLength="1"
      strokeDasharray="1 1.2"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      className={cn("motion-safe:animate-ink", className)}
      style={{ animationDelay: `${delay}ms` }}
    />
  );
}

/** Reloj con las agujas en la hora real de la zona guardada. */
function ClockSketch({ time }: { time: string }) {
  const [hours, minutes] = time.split(":").map(Number);
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" className="size-5 shrink-0 text-accent">
      <path d="M15 3C8 0 1 7 3 14s10 10 15 5 4-13-4-16" className="fill-surface" />
      <path d="M12 12V7.5" transform={`rotate(${(hours % 12) * 30 + minutes / 2} 12 12)`} />
      <path d="M12 12V5.5" strokeWidth="1.5" transform={`rotate(${minutes * 6} 12 12)`} />
    </svg>
  );
}

/** Agenda protegida: se escribe la ficha, cae el escudo y se marca la verificación. */
function SecureAgendaSketch() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 124"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.4"
      className="absolute right-6 hidden h-34 sm:block"
    >
      <g transform="rotate(-7 66 62)">
        <path className="fill-secondary" d="M27 20l87 1-2 87-85-2z" />
        <path className="fill-surface" d="M20 13l87 1-2 87-85-2z" />
        <path className="fill-accent" d="M84 14h13l-1 27-6-6-6 5z" />
        <path d="M14 27h12M14 42h12M14 57h12M14 72h12M14 87h12" />
        <path className="fill-secondary-soft" d="M35 27h31v33H35z" />
        <path className="fill-secondary" d="M38 59q1-14 12.5-14T63 59z" />
        <circle className="fill-accent-soft" cx="50.5" cy="39" r="6.5" />
        <Ink d="M36 71h34" delay={260} />
        <Ink d="M36 80h26" delay={380} />
        <Ink d="M36 89h18" delay={500} />
      </g>
      <g className="origin-center [transform-box:fill-box] motion-safe:animate-stamp" style={{ animationDelay: "560ms" }}>
        <path className="fill-success-soft" stroke="none" d="M112 50q12 8 26 8 3 38-26 53-29-15-26-53 14 0 26-8z" />
        <path className="fill-surface" d="M112 50q12 8 26 8 3 38-26 53-29-15-26-53 14 0 26-8z" />
      </g>
      <Ink d="M100 81l9 9q8-14 17-21" delay={860} strokeWidth="5" className="stroke-success" />
      <g className="origin-center text-accent [transform-box:fill-box] motion-safe:animate-sparkle motion-safe:[animation-fill-mode:backwards]" style={{ animationDelay: "1050ms" }}>
        <path d="M133 44l5-9M142 52l10-4M121 39l1-9" />
      </g>
    </svg>
  );
}
