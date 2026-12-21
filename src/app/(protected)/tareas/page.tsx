import type { Metadata } from "next";
import { Suspense } from "react";
import { TaskListRoute } from "@/features/tasks/containers/task-list-route";

export const metadata: Metadata = {
  title: "Mis tareas",
};

export default function TasksPage() {
  // useSearchParams requiere un límite de Suspense para no forzar el render
  // completo en cliente de la ruta durante el build.
  return (
    <Suspense>
      <TaskListRoute />
    </Suspense>
  );
}
