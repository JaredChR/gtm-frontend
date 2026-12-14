export type ReminderChannel = "IN_APP" | "EMAIL";
export type ReminderStatus = "PENDIENTE" | "NOTIFICADO" | "LEIDO" | "CANCELADO";

export interface Reminder {
  id: string;
  taskId: string;
  remindAt: string;
  channel: ReminderChannel;
  status: ReminderStatus;
  sent?: boolean;
  notifiedAt?: string;
  readAt?: string;
  createdAt?: string;
  updatedAt?: string;
}
