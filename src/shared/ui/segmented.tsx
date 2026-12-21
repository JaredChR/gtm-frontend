"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  /** Contador opcional (p. ej. tareas en ese estado). */
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  legend: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  /** Muestra la leyenda; por defecto solo la leen los lectores de pantalla. */
  showLegend?: boolean;
}

/**
 * Grupo de radios nativos con aspecto de pestañas. Se navega con flechas y el
 * estado activo se comunica por el propio radio, además del fondo y el peso.
 */
export function SegmentedControl<T extends string>({
  legend,
  value,
  options,
  onChange,
  className,
  showLegend = false,
}: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className={showLegend ? "mb-1.5 text-sm font-medium" : "sr-only"}>{legend}</legend>
      <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted-soft p-1 sm:inline-flex">
        {options.map((option) => (
          <label key={option.value} className="relative shrink-0">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-sm text-muted transition-colors hover:text-foreground sm:px-3",
                "peer-checked:bg-surface peer-checked:font-semibold peer-checked:text-foreground peer-checked:shadow-sm",
                "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-accent",
              )}
            >
              {option.label}
              {option.count !== undefined ? (
                <span className="hidden text-xs font-medium tabular-nums text-subtle min-[400px]:inline">{option.count}</span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
