import { apiClient } from "@/lib/api-client";
import type { Subtask } from "@/types/task";
import type { ApiSchema } from "@/types/api-schemas";

export type SubtareaApiDto = ApiSchema<"SubtareaDto">;

export interface GuardarSubtareaInput {
  title: string;
  completed: boolean;
}

export function mapSubtarea(dto: SubtareaApiDto, taskId: string): Subtask {
  return {
    id: String(dto.id),
    taskId,
    title: dto.titulo,
    completed: Boolean(dto.completada),
  };
}

export const subtaskService = {
  async list(taskId: string): Promise<Subtask[]> {
    const dto = await apiClient<SubtareaApiDto[]>(
      `/subtareas/tarea/${encodeURIComponent(taskId)}`,
    );
    return dto.map((item) => mapSubtarea(item, taskId));
  },

  async create(taskId: string, title: string): Promise<Subtask> {
    const dto = await apiClient<SubtareaApiDto>(
      `/subtareas/tarea/${encodeURIComponent(taskId)}`,
      {
        method: "POST",
        body: { titulo: title, completada: false },
      },
    );
    return mapSubtarea(dto, taskId);
  },

  async update(
    taskId: string,
    subtaskId: string,
    input: GuardarSubtareaInput,
  ): Promise<Subtask> {
    // El DTO del backend exige titulo aunque solo cambie completada.
    const dto = await apiClient<SubtareaApiDto>(
      `/subtareas/${encodeURIComponent(subtaskId)}`,
      {
        method: "PUT",
        body: { titulo: input.title, completada: input.completed },
      },
    );
    return mapSubtarea(dto, taskId);
  },

  async remove(subtaskId: string): Promise<void> {
    await apiClient<void>(`/subtareas/${encodeURIComponent(subtaskId)}`, {
      method: "DELETE",
    });
  },
};
