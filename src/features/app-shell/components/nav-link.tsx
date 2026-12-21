"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SidebarLinkProps {
  href: string;
  active: boolean;
  children: ReactNode;
  onNavigate?: () => void;
  className?: string;
  /** Id de un texto que complementa el nombre (p. ej. «7 pendientes»). */
  describedBy?: string;
}

/**
 * Enlace de navegación lateral. El elemento activo lleva el «marcapáginas»
 * de la marca: una cinta de acento a la izquierda, además de `aria-current`
 * y peso tipográfico para no depender solo del color.
 */
export function SidebarLink({ href, active, children, onNavigate, className, describedBy }: SidebarLinkProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-describedby={describedBy}
      onClick={onNavigate}
      className={cn(
        "relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
        "before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r-full before:bg-accent before:opacity-0 before:transition-opacity",
        active
          ? "bg-accent-soft font-semibold text-accent-strong before:opacity-100"
          : "text-muted hover:bg-muted-soft hover:text-foreground",
        className,
      )}
    >
      {children}
    </Link>
  );
}
