import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SettingsSectionProps {
  id: string;
  title: string;
  description: string;
  /** `danger` tiñe el título para la zona de acciones irreversibles. */
  tone?: "default" | "danger";
  children: ReactNode;
}

/**
 * Bloque de ajustes: título y explicación a la izquierda (un tercio) y el
 * contenido a la derecha en escritorio; apilados en móvil. Las secciones se
 * separan con reglas finas desde el contenedor, sin tarjetas.
 */
export function SettingsSection({ id, title, description, tone = "default", children }: SettingsSectionProps) {
  const titleId = `${id}-title`;
  return (
    <section
      aria-labelledby={titleId}
      className="grid gap-4 py-8 first:pt-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12"
    >
      <div className="space-y-1">
        <h2 id={titleId} className={cn("text-xl font-semibold tracking-tight", tone === "danger" ? "text-danger" : "text-secondary")}>
          {title}
        </h2>
        <p className="max-w-[45ch] text-sm text-pretty text-muted">{description}</p>
      </div>
      <div className="min-w-0 max-w-xl">{children}</div>
    </section>
  );
}
