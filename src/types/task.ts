import { Attachment } from "./attachment";
import { Label } from "./label";
import { Reminder } from "./reminder";

/** Límite de la API para la descripción de una tarea. */
export const TASK_DESCRIPTION_MAX = 10_000;

export type TaskPriority = "BAJA" | "MEDIA" | "ALTA";
export type TaskStatus = "PENDIENTE" | "COMPLETADA" | "CANCELADA";

export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  completed: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: TaskPriority;
  status: TaskStatus;
  labels?: Label[];
  subtasks?: Subtask[];
  reminders?: Reminder[];
  attachments?: Attachment[];
  version?: number;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}
