import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AgendaSketch } from "@/shared/brand/agenda-sketch";

interface PageHeaderProps {
  page: React.ComponentProps<typeof AgendaSketch>["page"];
  title: string;
  /** Una frase que dice qué se hace aquí, en lenguaje de estudiante. */
  description?: ReactNode;
  /** Acción principal de la vista (como mucho una primaria). */
  actions?: ReactNode;
  className?: string;
}

/**
 * Encabezado de vista de la zona privada: el mismo título que «Hoy» (sin
 * etiquetas en mayúsculas encima) y la acción principal alineada a la derecha.
 */
export function PageHeader({ page, title, description, actions, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 sm:gap-x-5">
        <div className="sm:row-span-2"><AgendaSketch page={page} /></div>
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
        {description ? (
          <p className="col-span-full max-w-[60ch] text-sm text-pretty text-muted sm:col-span-1 sm:text-base">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
