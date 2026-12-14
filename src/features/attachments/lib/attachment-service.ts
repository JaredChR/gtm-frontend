import { apiClient, apiDownload } from "@/lib/api-client";
import type { Attachment } from "@/types/attachment";

export interface AdjuntoApiDto {
  id: number;
  nombre: string;
  mimeType: string;
  sizeBytes?: number | null;
  updatedAt?: string | null;
}

export function mapAdjunto(dto: AdjuntoApiDto, taskId: string): Attachment {
  return {
    id: String(dto.id),
    taskId,
    fileName: dto.nombre,
    contentType: dto.mimeType,
    sizeBytes: dto.sizeBytes ?? undefined,
    createdAt: dto.updatedAt ?? undefined,
  };
}

export const attachmentService = {
  async list(taskId: string): Promise<Attachment[]> {
    const dto = await apiClient<AdjuntoApiDto[]>(
      `/adjuntos/tarea/${encodeURIComponent(taskId)}`,
    );
    return dto.map((item) => mapAdjunto(item, taskId));
  },

  async upload(taskId: string, file: File): Promise<Attachment> {
    const formData = new FormData();
    formData.append("file", file);
    const dto = await apiClient<AdjuntoApiDto>(
      `/adjuntos/tarea/${encodeURIComponent(taskId)}`,
      {
        method: "POST",
        body: formData,
      },
    );
    return mapAdjunto(dto, taskId);
  },

  async remove(attachmentId: string): Promise<void> {
    await apiClient<void>(`/adjuntos/${encodeURIComponent(attachmentId)}`, {
      method: "DELETE",
    });
  },

  async download(attachmentId: string, fileName: string): Promise<void> {
    const blob = await apiDownload(
      `/adjuntos/${encodeURIComponent(attachmentId)}/descargar`,
    );
    if (typeof document === "undefined") return;
    const objectUrl = URL.createObjectURL(blob);
    try {
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  },
};
