import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import { mapTarea, taskService } from "./task-service";

vi.mock("@/lib/api-client", () => ({
  apiClient: vi.fn(),
}));

const apiClientMock = vi.mocked(apiClient);

describe("taskService", () => {
  beforeEach(() => {
    apiClientMock.mockReset();
  });

  it("mapea la respuesta de la API al modelo de presentación", () => {
    const task = mapTarea({
      id: 7,
      titulo: "Preparar examen",
      descripcion: "Repasar temas 1-5",
      prioridad: "ALTA",
      estado: "PENDIENTE",
      fechaVencimiento: "2026-12-20T10:00:00",
      etiquetas: [{ id: 2, nombre: "Cálculo", colorHex: "#24547A" }],
    });

    expect(task).toMatchObject({
      id: "7",
      title: "Preparar examen",
      priority: "ALTA",
      status: "PENDIENTE",
      labels: [{ id: "2", name: "Cálculo", color: "#24547A" }],
    });
  });

  it("consulta la lista real en /api/v2/tareas", async () => {
    apiClientMock.mockResolvedValue({
      content: [
        {
          id: 1,
          titulo: "Estudiar",
          prioridad: "MEDIA",
          estado: "PENDIENTE",
          etiquetas: [],
        },
      ],
      pageNumber: 0,
      pageSize: 50,
      totalElements: 1,
      totalPages: 1,
      last: true,
    });

    const tasks = await taskService.list();

    expect(apiClientMock).toHaveBeenCalledWith(
      "/tareas?page=0&size=50&sortBy=createdAt&direction=DESC",
    );
    expect(tasks[0].title).toBe("Estudiar");
  });

  it("actualiza parcialmente con PATCH incluyendo estado", async () => {
    apiClientMock.mockResolvedValue({
      id: 1,
      titulo: "Estudiar",
      prioridad: "MEDIA",
      estado: "COMPLETADA",
      etiquetas: [],
    });

    await taskService.update("1", { estado: "COMPLETADA" });

    expect(apiClientMock).toHaveBeenCalledWith("/tareas/1", {
      method: "PATCH",
      body: { estado: "COMPLETADA" },
    });
  });
});
