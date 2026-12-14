import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import { labelService, mapEtiqueta } from "./label-service";

vi.mock("@/lib/api-client", () => ({
  apiClient: vi.fn(),
}));

const apiClientMock = vi.mocked(apiClient);

describe("labelService", () => {
  beforeEach(() => {
    apiClientMock.mockReset();
  });

  it("mapea etiquetas de la API v2", () => {
    expect(
      mapEtiqueta({ id: 2, nombre: "Cálculo", colorHex: "#24547A" }),
    ).toEqual({ id: "2", name: "Cálculo", color: "#24547A" });
  });

  it("lista, crea, actualiza y elimina etiquetas", async () => {
    apiClientMock.mockResolvedValue([
      { id: 1, nombre: "Estudio", colorHex: "#24547A" },
    ]);
    await labelService.list();
    expect(apiClientMock).toHaveBeenCalledWith("/etiquetas");

    apiClientMock.mockResolvedValue({
      id: 3,
      nombre: "Examen",
      colorHex: "#B91C1C",
    });
    await labelService.create({ nombre: "Examen", colorHex: "#B91C1C" });
    expect(apiClientMock).toHaveBeenCalledWith("/etiquetas", {
      method: "POST",
      body: { nombre: "Examen", colorHex: "#B91C1C" },
    });

    await labelService.update("3", { nombre: "Parcial", colorHex: "#1D4ED8" });
    expect(apiClientMock).toHaveBeenCalledWith("/etiquetas/3", {
      method: "PUT",
      body: { nombre: "Parcial", colorHex: "#1D4ED8" },
    });

    apiClientMock.mockResolvedValue(undefined);
    await labelService.remove("3");
    expect(apiClientMock).toHaveBeenCalledWith("/etiquetas/3", {
      method: "DELETE",
    });
  });
});
