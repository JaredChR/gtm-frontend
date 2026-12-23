import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SettingsSectionProps {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Posición en la página: escalona la entrada de las secciones. */
  order: number;
  /** `danger` tiñe el título para la zona de acciones irreversibles. */
  tone?: "default" | "danger";
  children: ReactNode;
}

/**
 * Bloque de ajustes: título y explicación a la izquierda (un tercio) y el
 * contenido a la derecha en escritorio; apilados en móvil. Las secciones se
 * separan con reglas finas desde el contenedor, sin tarjetas.
 */
export function SettingsSection({ id, title, description, icon: Icon, order, tone = "default", children }: SettingsSectionProps) {
  const titleId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className="group/section grid scroll-mt-20 gap-4 py-8 first:pt-2 motion-safe:animate-settle lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12"
      style={{ animationDelay: `${order * 70}ms` }}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-3 gap-y-1">
        <span
          aria-hidden
          className={cn(
            "row-span-2 grid size-10 place-items-center rounded-[11px_9px_12px_8px] motion-safe:group-target/section:animate-nudge",
            tone === "danger" ? "bg-danger-soft text-danger" : "bg-secondary-soft text-secondary",
          )}
        >
          <Icon className="size-5" />
        </span>
        <h2 id={titleId} className={cn("text-xl font-semibold tracking-tight", tone === "danger" ? "text-danger" : "text-secondary")}>
          {title}
        </h2>
        <p className="max-w-[45ch] text-sm text-pretty text-muted">{description}</p>
      </div>
      <div className="min-w-0 max-w-xl">{children}</div>
    </section>
  );
}
