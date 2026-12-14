import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, apiDownload, clearCsrfToken } from "./api-client";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("apiClient", () => {
  beforeEach(() => {
    clearCsrfToken();
    document.cookie = "XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("envía cookies de sesión y nunca un encabezado Authorization", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: { id: 1 } }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiClient<{ id: number }>("/tareas", { method: "GET" });

    expect(result).toEqual({ id: 1 });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:2828/api/v2/tareas");
    expect(init.credentials).toBe("include");
    expect(init.headers).not.toHaveProperty("Authorization");
  });

  it("añade X-XSRF-TOKEN en escrituras usando la cookie CSRF", async () => {
    document.cookie = "XSRF-TOKEN=csrf-123; path=/";
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: { ok: true } }));
    vi.stubGlobal("fetch", fetchMock);

    await apiClient("/tareas", { method: "POST", body: { titulo: "Estudiar" } });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.credentials).toBe("include");
    expect(init.headers["X-XSRF-TOKEN"]).toBe("csrf-123");
  });

  it("renueva la sesión una sola vez ante 401 y reintenta la petición", async () => {
    document.cookie = "XSRF-TOKEN=csrf-123; path=/";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: "No autorizado" }, 401))
      .mockResolvedValueOnce(jsonResponse({ data: { email: "user@example.com" } }, 200))
      .mockResolvedValueOnce(jsonResponse({ data: { content: [] } }, 200));
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiClient<{ content: unknown[] }>("/tareas");

    expect(result).toEqual({ content: [] });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1][0]).toBe("http://localhost:2828/api/v2/auth/refresh");
    expect(fetchMock.mock.calls[1][1].credentials).toBe("include");
  });

  it("descarga binarios incluyendo cookies y reintenta tras 401", async () => {
    document.cookie = "XSRF-TOKEN=csrf-123; path=/";
    const blob = new Blob(["contenido"], { type: "application/pdf" });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: "No autorizado" }, 401))
      .mockResolvedValueOnce(jsonResponse({ data: { ok: true } }, 200))
      .mockResolvedValueOnce(new Response(blob, { status: 200, headers: { "content-type": "application/pdf" } }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiDownload("/adjuntos/1/descargar");

    expect(result).toBeInstanceOf(Blob);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const [url, init] = fetchMock.mock.calls[2];
    expect(url).toBe("http://localhost:2828/api/v2/adjuntos/1/descargar");
    expect(init.credentials).toBe("include");
  });
});
