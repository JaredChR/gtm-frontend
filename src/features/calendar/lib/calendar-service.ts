import { apiClient } from "@/lib/api-client";
import type { Task } from "@/types/task";
import { mapTarea, type TareaApiDto } from "@/features/tasks/lib/task-service";

export const calendarService = {
  async listRange(desde: string, hasta: string): Promise<Task[]> {
    const params = new URLSearchParams({ desde, hasta });
    const dto = await apiClient<TareaApiDto[]>(`/tareas/calendario?${params.toString()}`);
    return dto.map(mapTarea);
  },

  async listUpcoming(days = 7): Promise<Task[]> {
    const dto = await apiClient<TareaApiDto[]>(`/tareas/proximas-vencer?dias=${days}`);
    return dto.map(mapTarea);
  },
};
