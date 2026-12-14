import { apiClient } from "@/lib/api-client";
import type { Reminder, ReminderStatus } from "@/types/reminder";

export interface RecordatorioApiDto {
  id: number;
  tareaId: number;
  programadoPara: string;
  estado: ReminderStatus;
  notificadoEn?: string | null;
  leidoEn?: string | null;
  createdAt?: string | null;
}

export function toUtcLocalDateTime(localValue: string): string {
  const date = new Date(localValue);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 19);
}

export function parseUtcDateTime(value?: string | null): Date | null {
  if (!value) return null;
  const normalized = /[zZ]|[+-]\d{2}:\d{2}$/.test(value) ? value : `${value}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function mapRecordatorio(dto: RecordatorioApiDto): Reminder {
  return {
    id: String(dto.id),
    taskId: String(dto.tareaId),
    remindAt: dto.programadoPara,
    channel: "IN_APP",
    status: dto.estado,
    sent: dto.estado === "NOTIFICADO" || dto.estado === "LEIDO",
    notifiedAt: dto.notificadoEn ?? undefined,
    readAt: dto.leidoEn ?? undefined,
    createdAt: dto.createdAt ?? undefined,
  };
}

export const reminderService = {
  async listAll(): Promise<Reminder[]> {
    const dto = await apiClient<RecordatorioApiDto[]>("/recordatorios");
    return dto.map(mapRecordatorio);
  },

  async listByTask(taskId: string): Promise<Reminder[]> {
    const dto = await apiClient<RecordatorioApiDto[]>(
      `/recordatorios/tarea/${encodeURIComponent(taskId)}`,
    );
    return dto.map(mapRecordatorio);
  },

  async create(taskId: string, programadoParaUtc: string): Promise<Reminder> {
    const dto = await apiClient<RecordatorioApiDto>(
      `/recordatorios/tarea/${encodeURIComponent(taskId)}`,
      {
        method: "POST",
        body: { programadoPara: programadoParaUtc },
      },
    );
    return mapRecordatorio(dto);
  },

  async markRead(reminderId: string): Promise<Reminder> {
    const dto = await apiClient<RecordatorioApiDto>(
      `/recordatorios/${encodeURIComponent(reminderId)}/leer`,
      { method: "PATCH" },
    );
    return mapRecordatorio(dto);
  },

  async remove(reminderId: string): Promise<void> {
    await apiClient<void>(`/recordatorios/${encodeURIComponent(reminderId)}`, {
      method: "DELETE",
    });
  },
};
