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
  version?: number | null;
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

export interface TaskFilters {
  search?: string;
  estado?: TaskStatus;
  prioridad?: TaskPriority;
}

export interface TareasEstadisticasApiDto {
  pendientes: number;
  completadas: number;
  canceladas: number;
  total: number;
}

export interface ActualizarTareaFormInput {
  titulo: string;
  descripcion: string | null;
  prioridad: TaskPriority;
  estado: TaskStatus;
  fechaVencimiento: string | null;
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
    version: dto.version ?? undefined,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

function buildListQuery(filters?: TaskFilters) {
  const params = new URLSearchParams({
    page: "0",
    size: "50",
    sortBy: "createdAt",
    direction: "DESC",
  });
  if (filters?.search?.trim()) params.set("search", filters.search.trim());
  if (filters?.estado) params.set("estado", filters.estado);
  if (filters?.prioridad) params.set("prioridad", filters.prioridad);
  return `/tareas?${params.toString()}`;
}

export const taskService = {
  async list(filters?: TaskFilters): Promise<Task[]> {
    const page = await apiClient<TareasPageApiDto>(buildListQuery(filters));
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

  async save(taskId: string, input: ActualizarTareaFormInput): Promise<Task> {
    return taskService.update(taskId, {
      titulo: input.titulo,
      descripcion: input.descripcion,
      prioridad: input.prioridad,
      estado: input.estado,
      fechaVencimiento: input.fechaVencimiento,
    });
  },

  async getStats(): Promise<TareasEstadisticasApiDto> {
    return apiClient<TareasEstadisticasApiDto>("/tareas/estadisticas");
  },

  async remove(taskId: string): Promise<void> {
    await apiClient<void>(`/tareas/${encodeURIComponent(taskId)}`, {
      method: "DELETE",
      body: {},
    });
  },
};
