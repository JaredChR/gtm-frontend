import type { Metadata } from "next";
import { TaskDetailContainer } from "@/features/tasks/containers/task-detail-container";

export const metadata: Metadata = {
  title: "Detalle de tarea",
};

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TaskDetailContainer taskId={id} />;
}
