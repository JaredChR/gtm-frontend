import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, apiDownload } from "@/lib/api-client";
import { attachmentService, mapAdjunto } from "./attachment-service";

vi.mock("@/lib/api-client", () => ({
  apiClient: vi.fn(),
  apiDownload: vi.fn(),
}));

const apiClientMock = vi.mocked(apiClient);
const apiDownloadMock = vi.mocked(apiDownload);

describe("attachmentService", () => {
  beforeEach(() => {
    apiClientMock.mockReset();
    apiDownloadMock.mockReset();
  });

  it("mapea los metadatos del backend al modelo de presentación", () => {
    expect(
      mapAdjunto(
        {
          id: 4,
          nombre: "apuntes.pdf",
          mimeType: "application/pdf",
          sizeBytes: 2048,
          updatedAt: "2026-12-14T10:00:00",
        },
        "9",
      ),
    ).toEqual({
      id: "4",
      taskId: "9",
      fileName: "apuntes.pdf",
      contentType: "application/pdf",
      sizeBytes: 2048,
      createdAt: "2026-12-14T10:00:00",
    });
  });

  it("lista y sube adjuntos con FormData", async () => {
    apiClientMock.mockResolvedValue([
      { id: 1, nombre: "notas.txt", mimeType: "text/plain" },
    ]);
    const list = await attachmentService.list("5");
    expect(apiClientMock).toHaveBeenCalledWith("/adjuntos/tarea/5");
    expect(list[0].fileName).toBe("notas.txt");

    apiClientMock.mockResolvedValue({
      id: 2,
      nombre: "examen.pdf",
      mimeType: "application/pdf",
    });
    const file = new File(["contenido"], "examen.pdf", { type: "application/pdf" });
    await attachmentService.upload("5", file);

    const [path, options] = apiClientMock.mock.calls[1];
    expect(path).toBe("/adjuntos/tarea/5");
    expect(options?.method).toBe("POST");
    expect(options?.body).toBeInstanceOf(FormData);
    expect((options?.body as FormData).get("file")).toBe(file);
  });

  it("elimina y descarga adjuntos", async () => {
    apiClientMock.mockResolvedValue(undefined);
    await attachmentService.remove("3");
    expect(apiClientMock).toHaveBeenCalledWith("/adjuntos/3", {
      method: "DELETE",
    });

    apiDownloadMock.mockResolvedValue(new Blob(["datos"]));
    const createObjectURL = vi.fn().mockReturnValue("blob:test");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { value: createObjectURL, configurable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: revokeObjectURL, configurable: true });
    const click = vi.fn();
    const originalCreateElement = document.createElement.bind(document);
    const createSpy = vi.spyOn(document, "createElement").mockImplementation((tag) => {
      const element = originalCreateElement(tag);
      if (tag === "a") {
        element.click = click;
      }
      return element;
    });

    await attachmentService.download("3", "examen.pdf");

    expect(apiDownloadMock).toHaveBeenCalledWith("/adjuntos/3/descargar");
    expect(createObjectURL).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test");
    createSpy.mockRestore();
  });
});
