"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  closeLabel: string;
  children: ReactNode;
  /** En móvil se presenta como hoja inferior a pantalla completa de ancho. */
  className?: string;
  /** Rol de alerta para confirmaciones destructivas. */
  role?: "dialog" | "alertdialog";
}

/**
 * Diálogo modal sobre `<dialog>` nativo: aporta foco atrapado, cierre con
 * Escape, fondo inerte y devolución del foco al disparador sin dependencias.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  closeLabel,
  children,
  className,
  role = "dialog",
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  // Distingue el cierre pedido por React del cierre iniciado por el navegador.
  const openRef = useRef(open);

  useEffect(() => {
    const dialog = ref.current;
    openRef.current = open;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // `autoFocus` de React se aplica antes de abrir el modal; se enfoca aquí
      // el control marcado para que el foco no caiga en «Cerrar».
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      role={role}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={(event) => {
        // React propaga también los eventos de los selectores dentro del diálogo.
        if (event.target === event.currentTarget && openRef.current) onClose();
      }}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Un clic en el fondo (fuera del contenido) cierra el diálogo.
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "m-0 mt-auto w-full max-w-none rounded-t-2xl border border-border bg-surface p-0 wrap-anywhere text-foreground shadow-raised",
        "sm:m-auto sm:max-w-lg sm:rounded-2xl",
        className,
      )}
    >
      {open ? (
        <div className="flex max-h-[90dvh] flex-col">
          <header className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6">
            <div className="space-y-1">
              <h2 id={titleId} className="text-lg font-semibold leading-snug">
                {title}
              </h2>
              {description ? (
                <p id={descriptionId} className="text-sm text-muted">
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="-mr-2 -mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-muted-soft hover:text-foreground"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </header>
          <div className="overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pb-6">
            {children}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
