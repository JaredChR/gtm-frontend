"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { routes } from "@/config/routes";
import { TaskQuickForm } from "@/features/tasks/components/task-quick-form";
import { dateInputValue } from "@/features/tasks/lib/due-date";
import { wallNow } from "@/lib/time-zone";
import { useLanguage } from "@/providers/language-provider";
import { Dialog } from "@/shared/ui/dialog";
import type { Task } from "@/types/task";

interface NewTaskContextValue {
  /** Abre el diálogo; por defecto la entrega se propone para hoy. */
  openNewTask: (date?: string) => void;
  /** Anuncia una tarea creada desde otro punto (p. ej. la captura de «Hoy»). */
  announceCreated: (task: Pick<Task, "id" | "title">) => void;
}

const NewTaskContext = createContext<NewTaskContextValue | undefined>(undefined);

const NOTICE_MS = 6000;

export function NewTaskProvider({ children }: { children: ReactNode }) {
  const { t, tf } = useLanguage();
  const [open, setOpen] = useState(false);
  const [defaultDate, setDefaultDate] = useState("");
  // La clave reinicia el formulario en cada apertura.
  const [formKey, setFormKey] = useState(0);
  const [notice, setNotice] = useState<Pick<Task, "id" | "title"> | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const openNewTask = useCallback((date?: string) => {
    setDefaultDate(date ?? dateInputValue(wallNow()));
    setFormKey((key) => key + 1);
    setOpen(true);
  }, []);

  const value = useMemo<NewTaskContextValue>(
    () => ({ openNewTask, announceCreated: setNotice }),
    [openNewTask],
  );

  return (
    <NewTaskContext.Provider value={value}>
      {children}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t("shellNewTask")}
        closeLabel={t("shellClose")}
      >
        <TaskQuickForm
          key={formKey}
          defaultDate={defaultDate}
          cancelLabel={t("shellCancel")}
          onCancel={() => setOpen(false)}
          onCreated={(task) => {
            setOpen(false);
            setNotice(task);
          }}
        />
      </Dialog>
      {/* Región viva siempre presente para que el anuncio se lea al aparecer. */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 lg:bottom-6"
      >
        {notice ? (
          <div className="pointer-events-auto flex max-w-md animate-sheet-up items-center gap-3 rounded-xl bg-foreground px-4 py-3 text-sm text-background shadow-raised">
            <span className="min-w-0 flex-1 truncate">{tf("taskQuickCreated", { title: notice.title })}</span>
            <Link
              href={routes.protected.taskDetail(notice.id)}
              onClick={() => setNotice(null)}
              className="inline-flex min-h-11 shrink-0 items-center rounded-md px-2 font-semibold underline-offset-4 hover:underline focus-visible:outline-background"
            >
              {t("taskQuickOpen")}
            </Link>
          </div>
        ) : null}
      </div>
    </NewTaskContext.Provider>
  );
}

export function useNewTask() {
  const context = useContext(NewTaskContext);
  if (!context) throw new Error("useNewTask debe usarse dentro de NewTaskProvider");
  return context;
}
