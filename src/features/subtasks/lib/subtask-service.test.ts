import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import { mapSubtarea, subtaskService } from "./subtask-service";

vi.mock("@/lib/api-client", () => ({
  apiClient: vi.fn(),
}));

const apiClientMock = vi.mocked(apiClient);

describe("subtaskService", () => {
  beforeEach(() => {
    apiClientMock.mockReset();
  });

  it("mapea subtareas al modelo de presentación", () => {
    expect(
      mapSubtarea({ id: 8, titulo: "Repasar apuntes", completada: true }, "5"),
    ).toEqual({
      id: "8",
      taskId: "5",
      title: "Repasar apuntes",
      completed: true,
    });
  });

  it("lista y crea subtareas bajo la tarea", async () => {
    apiClientMock.mockResolvedValue([
      { id: 1, titulo: "Primera", completada: false },
    ]);
    const list = await subtaskService.list("5");
    expect(apiClientMock).toHaveBeenCalledWith("/subtareas/tarea/5");
    expect(list[0].title).toBe("Primera");

    apiClientMock.mockResolvedValue({
      id: 2,
      titulo: "Segunda",
      completada: false,
    });
    await subtaskService.create("5", "Segunda");
    expect(apiClientMock).toHaveBeenCalledWith("/subtareas/tarea/5", {
      method: "POST",
      body: { titulo: "Segunda", completada: false },
    });
  });

  it("actualiza enviando título y estado, y elimina", async () => {
    apiClientMock.mockResolvedValue({
      id: 2,
      titulo: "Segunda",
      completada: true,
    });
    await subtaskService.update("5", "2", {
      title: "Segunda",
      completed: true,
    });
    expect(apiClientMock).toHaveBeenCalledWith("/subtareas/2", {
      method: "PUT",
      body: { titulo: "Segunda", completada: true },
    });

    apiClientMock.mockResolvedValue(undefined);
    await subtaskService.remove("2");
    expect(apiClientMock).toHaveBeenCalledWith("/subtareas/2", {
      method: "DELETE",
    });
  });
});
