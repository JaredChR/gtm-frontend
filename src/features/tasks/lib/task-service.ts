import { apiClient } from "@/lib/api-client";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";
import type { ApiSchema } from "@/types/api-schemas";

export type TareaApiDto = ApiSchema<"TareaDto">;

export type TareasPageApiDto = ApiSchema<"PageResponseTareaDto">;

export type CrearTareaInput = ApiSchema<"CrearTareaRequest">;

/** `version`: la leída; si no coincide, la API responde 409 `CONCURRENT_MODIFICATION`. */
export type ActualizarTareaInput = ApiSchema<"ActualizarTareaRequest">;

export type TaskSortField = "createdAt" | "fechaVencimiento" | "prioridad" | "titulo";

export interface TaskFilters {
  search?: string;
  estado?: TaskStatus;
  prioridad?: TaskPriority;
  etiquetaId?: string;
  /** Instantes ISO-8601 UTC sobre la fecha de vencimiento. */
  desde?: string;
  hasta?: string;
  sortBy?: TaskSortField;
  direction?: "ASC" | "DESC";
  page?: number;
  size?: number;
}

export interface TaskPage {
  items: Task[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export type TareasEstadisticasApiDto = ApiSchema<"EstadisticasDto">;

export interface ActualizarTareaFormInput {
  titulo: string;
  descripcion: string | null;
  prioridad: TaskPriority;
  estado: TaskStatus;
  fechaVencimiento: string | null;
  /** Versión con la que se abrió el formulario (control optimista, ADR-0009 del backend). */
  version?: number;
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
    page: String(filters?.page ?? 0),
    size: String(filters?.size ?? 50),
    sortBy: filters?.sortBy ?? "createdAt",
    direction: filters?.direction ?? "DESC",
  });
  if (filters?.search?.trim()) params.set("search", filters.search.trim());
  if (filters?.estado) params.set("estado", filters.estado);
  if (filters?.prioridad) params.set("prioridad", filters.prioridad);
  if (filters?.etiquetaId) params.set("etiquetaId", filters.etiquetaId);
  if (filters?.desde) params.set("desde", filters.desde);
  if (filters?.hasta) params.set("hasta", filters.hasta);
  return `/tareas?${params.toString()}`;
}

export const taskService = {
  async list(filters?: TaskFilters): Promise<Task[]> {
    const page = await apiClient<TareasPageApiDto>(buildListQuery(filters));
    return page.content.map(mapTarea);
  },

  async listPage(filters?: TaskFilters): Promise<TaskPage> {
    const page = await apiClient<TareasPageApiDto>(buildListQuery(filters));
    return {
      items: page.content.map(mapTarea),
      page: page.pageNumber,
      size: page.pageSize,
      totalElements: page.totalElements,
      totalPages: page.totalPages,
      last: page.last,
    };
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
      ...(input.version === undefined ? {} : { version: input.version }),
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
