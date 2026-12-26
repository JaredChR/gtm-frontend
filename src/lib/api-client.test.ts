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

  it("renueva la sesión y repite una escritura rechazada por sesión caducada", async () => {
    document.cookie = "XSRF-TOKEN=csrf-123; path=/";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: "No autorizado", codigo: "SESSION_INVALID" }, 401))
      .mockResolvedValueOnce(jsonResponse({ data: { ok: true } }))
      .mockResolvedValueOnce(jsonResponse({ data: { id: 7 } }, 201));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiClient("/tareas", { method: "POST", body: { titulo: "Estudiar" } })).resolves.toEqual({ id: 7 });
    expect(fetchMock.mock.calls[1][0]).toBe("http://localhost:2828/api/v2/auth/refresh");
    expect(fetchMock.mock.calls[2][1].body).toBe(JSON.stringify({ titulo: "Estudiar" }));
  });

  it("no repite una escritura cuyo 401 no se debe a la sesión", async () => {
    document.cookie = "XSRF-TOKEN=csrf-123; path=/";
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ message: "Datos incorrectos.", codigo: "ACCOUNT_DELETE_WRONG_PASSWORD" }, 401));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      apiClient("/auth/cuenta/eliminar", { method: "POST", body: { passwordActual: "x" } }),
    ).rejects.toMatchObject({ status: 401, details: { codigo: "ACCOUNT_DELETE_WRONG_PASSWORD" } });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("renueva la sesión al iniciar la vinculación de un proveedor", async () => {
    document.cookie = "XSRF-TOKEN=csrf-123; path=/";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: "No autorizado", codigo: "SESSION_INVALID" }, 401))
      .mockResolvedValueOnce(jsonResponse({ data: { ok: true } }))
      .mockResolvedValueOnce(jsonResponse({ data: { authorizationUrl: "https://example.com" } }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiClient("/auth/oauth/google/link/start", { method: "POST" })).resolves.toEqual({
      authorizationUrl: "https://example.com",
    });
    expect(fetchMock.mock.calls[1][0]).toBe("http://localhost:2828/api/v2/auth/refresh");
  });

  it("pide otro token y repite la escritura cuando el CSRF caducó", async () => {
    document.cookie = "XSRF-TOKEN=viejo; path=/";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: "Token CSRF", codigo: "CSRF_INVALID" }, 403))
      .mockResolvedValueOnce(jsonResponse({ data: { token: "nuevo" } }))
      .mockResolvedValueOnce(jsonResponse({ data: { id: 7 } }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiClient("/tareas", { method: "POST", body: {} })).resolves.toEqual({ id: 7 });
    expect(fetchMock.mock.calls[2][1].headers["X-XSRF-TOKEN"]).toBe("nuevo");
  });

  it("no repite una escritura denegada por permisos", async () => {
    document.cookie = "XSRF-TOKEN=csrf-123; path=/";
    const fetchMock = vi
      .fn()
      .mockImplementation(async () => jsonResponse({ message: "Sin permiso", codigo: "ACCESS_DENIED" }, 403));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiClient("/admin/usuarios/1", { method: "PATCH", body: {} })).rejects.toMatchObject({ status: 403 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("renueva dentro de un bloqueo compartido entre pestañas", async () => {
    document.cookie = "XSRF-TOKEN=csrf-123; path=/";
    const events: string[] = [];
    const fetchMock = vi.fn(async (url: string) => {
      if (url.endsWith("/auth/refresh")) events.push("refresh");
      return events.includes("refresh") ? jsonResponse({ data: [] }) : jsonResponse({}, 401);
    });
    vi.stubGlobal("fetch", fetchMock);
    const request = vi.fn(async (name: string, run: () => Promise<boolean>) => {
      events.push(`lock:${name}`);
      const result = await run();
      events.push("unlock");
      return result;
    });
    vi.stubGlobal("navigator", { locks: { request } });

    await apiClient("/tareas");

    expect(events).toEqual(["lock:gtm-session-refresh", "refresh", "unlock"]);
  });
});