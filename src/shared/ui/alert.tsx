import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type AlertTone = "info" | "success" | "warning" | "danger";

const toneStyles: Record<AlertTone, string> = {
  info: "bg-secondary-soft text-secondary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert };

interface InlineAlertProps {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
  /** Acción de recuperación (p. ej. «Reintentar»). */
  action?: ReactNode;
  className?: string;
  id?: string;
  /**
   * `false` cuando el aviso ya vive dentro de una región `aria-live`
   * persistente: así no se anuncia dos veces.
   */
  announce?: boolean;
}

/**
 * Mensaje en línea con icono y texto (no solo color). Los errores se anuncian
 * con `role="alert"`; el resto con `role="status"`. Los textos explican qué
 * pasó y cómo seguir, sin disculpas.
 */
export function InlineAlert({
  tone = "info",
  title,
  children,
  action,
  className,
  id,
  announce = true,
}: InlineAlertProps) {
  const Icon = icons[tone];
  return (
    <div
      id={id}
      role={announce ? (tone === "danger" ? "alert" : "status") : undefined}
      className={cn(
        "flex items-start gap-2.5 rounded-lg px-3 py-2.5 text-sm",
        toneStyles[tone],
        className,
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className="text-pretty">{children}</div> : null}
      </div>
      {action ? <div className="-my-1 shrink-0">{action}</div> : null}
    </div>
  );
}
