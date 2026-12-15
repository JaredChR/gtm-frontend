import { ReactNode } from "react";
import { AppNav } from "@/shared/components/app-nav";
import { cn } from "@/lib/cn";
import { SiteFooter } from "@/shared/components/site-footer";
import { SkipLink } from "@/shared/components/skip-link";

interface AppShellProps {
  children: ReactNode;
  className?: string;
}

export function AppShell({ children, className }: AppShellProps) {
  return (
    <div className={cn("min-h-screen bg-[var(--background)] text-[var(--foreground)]", className)}>
      <SkipLink />
      <AppNav />
      <main
        id="contenido-principal"
        tabIndex={-1}
        className="mx-auto max-w-6xl px-4 py-6 space-y-6 outline-none sm:px-6 sm:py-8"
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
