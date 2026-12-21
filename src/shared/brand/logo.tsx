import { cn } from "@/lib/cn";

/** Las dos páginas de la agenda dejan una marca de verificación en negativo. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden focusable="false" className={cn("h-8 w-8", className)}>
      <path
        className="fill-accent"
        d="M1 6a1.6 1.6 0 0 1 2-1.55Q10 5.5 15 10v9l-7-5.5a1 1 0 0 0-1.46 1.33L15 26v3Q10 25.7 3 25a2.2 2.2 0 0 1-2-2.2Z"
      />
      <path
        className="fill-foreground"
        d="M17 10Q22 5.5 29 4.45A1.6 1.6 0 0 1 31 6v16.8a2.2 2.2 0 0 1-2 2.2q-7 .7-12 4v-3l11.5-17a.85.85 0 0 0-1.28-1.1L17 19Z"
      />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  /** Texto descriptivo bajo el nombre; se omite en espacios reducidos. */
  tagline?: string;
}

export function Logo({ className, tagline }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-2xl font-extrabold tracking-[-0.045em] text-foreground">GTM</span>
        {tagline ? <span className="mt-1 text-xs text-muted">{tagline}</span> : null}
      </span>
    </span>
  );
}
