import type { TaskPriority, TaskStatus } from "@/types/task";

/** Claves de catálogo para los enums de la API; evita mostrar valores crudos. */
export const statusKey: Record<TaskStatus, string> = {
  PENDIENTE: "taskStatusPending",
  COMPLETADA: "taskStatusCompleted",
  CANCELADA: "taskStatusCancelled",
};

export const priorityKey: Record<TaskPriority, string> = {
  ALTA: "taskPriorityHigh",
  MEDIA: "taskPriorityMedium",
  BAJA: "taskPriorityLow",
};

export const priorityLongKey: Record<TaskPriority, string> = {
  ALTA: "taskPriorityHighLong",
  MEDIA: "taskPriorityMediumLong",
  BAJA: "taskPriorityLowLong",
};
