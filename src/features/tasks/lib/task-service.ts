import { apiClient } from "@/lib/api-client";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";

interface EtiquetaApiDto {
  id: number;
  nombre: string;
  colorHex: string;
}

export interface TareaApiDto {
  id: number;
  titulo: string;
  descripcion?: string | null;
  prioridad: TaskPriority;
  estado: TaskStatus;
  fechaVencimiento?: string | null;
  etiquetas?: EtiquetaApiDto[] | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TareasPageApiDto {
  content: TareaApiDto[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface CrearTareaInput {
  titulo: string;
  descripcion?: string;
  prioridad?: TaskPriority;
  fechaVencimiento?: string | null;
  etiquetasIds?: number[];
}

export interface ActualizarTareaInput {
  titulo?: string;
  descripcion?: string | null;
  prioridad?: TaskPriority;
  estado?: TaskStatus;
  fechaVencimiento?: string | null;
  etiquetasIds?: number[];
}

export function mapTarea(dto: TareaApiDto): Task {
  return {
    id: String(dto.id),
    title: dto.titulo,
    description: dto.descripcion ?? undefined,
    dueDate: dto.fechaVencimiento ?? undefined,
    priority: dto.prioridad,
    status: dto.estado,
    labels: (dto.etiquetas ?? []).map((etiqueta) => ({
      id: String(etiqueta.id),
      name: etiqueta.nombre,
      color: etiqueta.colorHex,
    })),
    subtasks: [],
    reminders: [],
    attachments: [],
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

export const taskService = {
  async list(): Promise<Task[]> {
    const page = await apiClient<TareasPageApiDto>(
      "/tareas?page=0&size=50&sortBy=createdAt&direction=DESC",
    );
    return page.content.map(mapTarea);
  },

  async get(taskId: string): Promise<Task> {
    const dto = await apiClient<TareaApiDto>(`/tareas/${encodeURIComponent(taskId)}`);
    return mapTarea(dto);
  },

  async create(input: CrearTareaInput): Promise<Task> {
    const dto = await apiClient<TareaApiDto>("/tareas", {
      method: "POST",
      body: input,
    });
    return mapTarea(dto);
  },

  async update(taskId: string, input: ActualizarTareaInput): Promise<Task> {
    const dto = await apiClient<TareaApiDto>(`/tareas/${encodeURIComponent(taskId)}`, {
      method: "PATCH",
      body: input,
    });
    return mapTarea(dto);
  },

  async remove(taskId: string): Promise<void> {
    await apiClient<void>(`/tareas/${encodeURIComponent(taskId)}`, {
      method: "DELETE",
      body: {},
    });
  },
};
