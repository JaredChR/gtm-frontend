import type { ReactNode } from "react";
import { ReminderAlerts } from "@/features/reminders/containers/reminder-alerts";
import { SkipLink } from "@/shared/components/skip-link";
import { DocumentTitle } from "../components/document-title";
import { MobileNav } from "../components/mobile-nav";
import { Sidebar } from "../components/sidebar";
import { Topbar } from "../components/topbar";
import { NewTaskProvider } from "./new-task-provider";

/**
 * Estructura de la zona privada: barra lateral en escritorio, barra superior
 * con búsqueda y creación, y navegación inferior en móvil.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <NewTaskProvider>
      <DocumentTitle />
      <SkipLink />
      <div className="flex min-h-dvh bg-background text-foreground">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main
            id="contenido-principal"
            tabIndex={-1}
            className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 outline-none sm:px-6 lg:px-10 lg:pb-12 lg:pt-8"
          >
            {children}
          </main>
        </div>
      </div>
      <MobileNav />
      <ReminderAlerts />
    </NewTaskProvider>
  );
}
