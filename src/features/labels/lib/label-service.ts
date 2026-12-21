import { apiClient } from "@/lib/api-client";
import type { Label } from "@/types/label";
import type { ApiSchema } from "@/types/api-schemas";

export type EtiquetaApiDto = ApiSchema<"EtiquetaDto">;

export interface GuardarEtiquetaInput {
  nombre: string;
  colorHex: string;
}

export function mapEtiqueta(dto: EtiquetaApiDto): Label {
  return {
    id: String(dto.id),
    name: dto.nombre,
    color: dto.colorHex,
  };
}

export const labelService = {
  async list(): Promise<Label[]> {
    const dto = await apiClient<EtiquetaApiDto[]>("/etiquetas");
    return dto.map(mapEtiqueta);
  },

  async create(input: GuardarEtiquetaInput): Promise<Label> {
    const dto = await apiClient<EtiquetaApiDto>("/etiquetas", {
      method: "POST",
      body: { nombre: input.nombre, colorHex: input.colorHex },
    });
    return mapEtiqueta(dto);
  },

  async update(labelId: string, input: GuardarEtiquetaInput): Promise<Label> {
    const dto = await apiClient<EtiquetaApiDto>(
      `/etiquetas/${encodeURIComponent(labelId)}`,
      {
        method: "PUT",
        body: { nombre: input.nombre, colorHex: input.colorHex },
      },
    );
    return mapEtiqueta(dto);
  },

  async remove(labelId: string): Promise<void> {
    await apiClient<void>(`/etiquetas/${encodeURIComponent(labelId)}`, {
      method: "DELETE",
    });
  },
};
