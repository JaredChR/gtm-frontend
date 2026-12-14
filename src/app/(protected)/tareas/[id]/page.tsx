import { TaskDetailContainer } from "@/features/tasks/containers/task-detail-container";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TaskDetailContainer taskId={id} />;
}
