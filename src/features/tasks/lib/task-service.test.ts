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
      version: 3,
      createdAt: "2026-12-01T08:00:00",
      updatedAt: "2026-12-02T08:00:00",
    });

    expect(task).toMatchObject({
      id: "7",
      title: "Preparar examen",
      priority: "ALTA",
      status: "PENDIENTE",
      version: 3,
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

  it("envía filtros combinados compatibles con el backend", async () => {
    apiClientMock.mockResolvedValue({
      content: [],
      pageNumber: 0,
      pageSize: 50,
      totalElements: 0,
      totalPages: 0,
      last: true,
    });

    await taskService.list({
      search: "  cálculo  ",
      estado: "PENDIENTE",
      prioridad: "ALTA",
    });

    expect(apiClientMock).toHaveBeenCalledWith(
      "/tareas?page=0&size=50&sortBy=createdAt&direction=DESC&search=c%C3%A1lculo&estado=PENDIENTE&prioridad=ALTA",
    );
  });

  it("filtra por etiqueta y rango y ordena por vencimiento", async () => {
    apiClientMock.mockResolvedValue({
      content: [],
      pageNumber: 0,
      pageSize: 20,
      totalElements: 0,
      totalPages: 0,
      last: true,
    });

    await taskService.list({
      etiquetaId: "4",
      estado: "PENDIENTE",
      hasta: "2026-12-19T06:00:00.000Z",
      sortBy: "fechaVencimiento",
      direction: "ASC",
      size: 20,
    });

    expect(apiClientMock).toHaveBeenCalledWith(
      "/tareas?page=0&size=20&sortBy=fechaVencimiento&direction=ASC&estado=PENDIENTE&etiquetaId=4&hasta=2026-12-19T06%3A00%3A00.000Z",
    );
  });

  it("listPage conserva los metadatos de paginación", async () => {
    apiClientMock.mockResolvedValue({
      content: [{ id: 9, titulo: "Leer", prioridad: "BAJA", estado: "PENDIENTE" }],
      pageNumber: 2,
      pageSize: 20,
      totalElements: 61,
      totalPages: 4,
      last: false,
    });

    const page = await taskService.listPage({ page: 2, size: 20 });

    expect(apiClientMock).toHaveBeenCalledWith(
      "/tareas?page=2&size=20&sortBy=createdAt&direction=DESC",
    );
    expect(page).toMatchObject({
      page: 2,
      totalPages: 4,
      totalElements: 61,
      last: false,
    });
    expect(page.items[0].title).toBe("Leer");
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

  it("guarda el formulario completo de edición", async () => {
    apiClientMock.mockResolvedValue({
      id: 1,
      titulo: "Actualizada",
      prioridad: "ALTA",
      estado: "COMPLETADA",
      fechaVencimiento: "2026-12-20T10:00:00",
      etiquetas: [],
    });

    const saved = await taskService.save("1", {
      titulo: "Actualizada",
      descripcion: null,
      prioridad: "ALTA",
      estado: "COMPLETADA",
      fechaVencimiento: "2026-12-20T10:00:00",
    });

    expect(apiClientMock).toHaveBeenCalledWith("/tareas/1", {
      method: "PATCH",
      body: {
        titulo: "Actualizada",
        descripcion: null,
        prioridad: "ALTA",
        estado: "COMPLETADA",
        fechaVencimiento: "2026-12-20T10:00:00",
      },
    });
    expect(saved.status).toBe("COMPLETADA");
  });

  it("envía la versión leída para que la API rechace ediciones obsoletas", async () => {
    apiClientMock.mockResolvedValue({
      id: 1,
      titulo: "Actualizada",
      prioridad: "ALTA",
      estado: "PENDIENTE",
      etiquetas: [],
      version: 4,
    });

    const saved = await taskService.save("1", {
      titulo: "Actualizada",
      descripcion: null,
      prioridad: "ALTA",
      estado: "PENDIENTE",
      fechaVencimiento: null,
      version: 3,
    });

    expect(apiClientMock).toHaveBeenCalledWith("/tareas/1", {
      method: "PATCH",
      body: expect.objectContaining({ titulo: "Actualizada", version: 3 }),
    });
    expect(saved.version).toBe(4);
  });

  it("consulta las estadísticas reales del usuario", async () => {
    apiClientMock.mockResolvedValue({
      pendientes: 2,
      completadas: 3,
      canceladas: 1,
      total: 6,
    });

    const stats = await taskService.getStats();

    expect(apiClientMock).toHaveBeenCalledWith("/tareas/estadisticas");
    expect(stats.total).toBe(6);
  });
});
