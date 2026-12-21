import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Bloque de carga que reserva el espacio final y evita desplazamientos (CLS). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-md bg-muted-soft", className)} />;
}

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

/** Estado vacío orientado a la siguiente acción, no a la ausencia. */
export function EmptyState({ title, description, action, icon, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-start gap-3 py-6", className)}>
      {icon ? <div className="text-subtle">{icon}</div> : null}
      <div className="space-y-1">
        <p className="font-medium text-foreground">{title}</p>
        {description ? <p className="text-sm text-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

interface ProgressProps {
  value: number;
  max: number;
  label: string;
  className?: string;
}

/** Barra de progreso con nombre accesible y valor textual. */
export function Progress({ value, max, label, className }: ProgressProps) {
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted-soft", className)}
    >
      <div
        className="h-full rounded-full bg-success transition-[width] duration-200 ease-out"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
