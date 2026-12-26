import { env } from "./env";
import type { HttpMethod } from "@/types/api";

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: HeadersInit;
  /** Conservado por compatibilidad; la sesión viaja en cookies HttpOnly. */
  auth?: boolean;
  cache?: RequestCache;
  signal?: AbortSignal;
}

export class ApiClientError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const NO_REFRESH_PATHS = [
  "/auth/login",
  "/auth/registro",
  "/auth/refresh",
  "/auth/logout",
  "/auth/csrf",
  "/auth/oauth/",
];
/** Excepción dentro de `/auth/oauth/`: vincular un proveedor exige sesión. */
const OAUTH_LINK_PATH = /^\/auth\/oauth\/[^/]+\/link\/start$/;

let csrfTokenCache: string | null = null;
let refreshPromise: Promise<boolean> | null = null;
let sessionRejectedListener: (() => void) | null = null;

/**
 * Avisa cuando la API rechaza la renovación (401): la sesión terminó. No se
 * llama ante fallos de red, 429 o 5xx, que no dicen nada sobre la sesión.
 */
export function onSessionRejected(listener: () => void) {
  sessionRejectedListener = listener;
  return () => {
    if (sessionRejectedListener === listener) sessionRejectedListener = null;
  };
}

function buildUrl(path: string) {
  if (path.startsWith("http")) return path;
  return `${env.NEXT_PUBLIC_API_BASE_URL}${path}`;
}

function buildHeaders(isJson: boolean, optionsHeaders?: HeadersInit): Record<string, string> {
  const headers: Record<string, string> = {};
  if (optionsHeaders) {
    new Headers(optionsHeaders).forEach((value, key) => {
      headers[key] = value;
    });
  }
  if (isJson && !Object.keys(headers).some((key) => key.toLowerCase() === "content-type")) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

export function clearCsrfToken() {
  csrfTokenCache = null;
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${encodeURIComponent(name)}=`;
  const found = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(prefix));
  return found ? decodeURIComponent(found.slice(prefix.length)) : null;
}

async function fetchCsrfToken(force = false): Promise<string> {
  if (!force) {
    const fromCookie = readCookie("XSRF-TOKEN");
    if (fromCookie) {
      csrfTokenCache = fromCookie;
      return fromCookie;
    }
    if (csrfTokenCache) return csrfTokenCache;
  }

  const response = await fetch(buildUrl("/auth/csrf"), {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  const token = payload?.data?.token ?? readCookie("XSRF-TOKEN");
  if (!response.ok || typeof token !== "string" || !token) {
    throw new ApiClientError("No se pudo obtener el token CSRF", response.status, payload);
  }
  csrfTokenCache = token;
  return token;
}

async function errorCode(response: Response): Promise<unknown> {
  const payload = await response.clone().json().catch(() => null);
  return payload?.codigo;
}

/**
 * Un 401 por sesión caducada se rechaza antes de ejecutar nada, así que también
 * es seguro repetir una escritura. Otros 401 (p. ej. contraseña incorrecta al
 * eliminar la cuenta) traen su propio código y no se repiten.
 */
async function shouldAttemptRefresh(path: string, method: string, response: Response) {
  if (response.status !== 401) return false;
  if (!OAUTH_LINK_PATH.test(path) && NO_REFRESH_PATHS.some((prefix) => path.startsWith(prefix))) {
    return false;
  }
  return SAFE_METHODS.has(method) || (await errorCode(response)) === "SESSION_INVALID";
}

async function performRefresh(): Promise<boolean> {
  try {
    let token = await fetchCsrfToken();
    let response = await fetch(buildUrl("/auth/refresh"), {
      method: "POST",
      credentials: "include",
      headers: { "X-XSRF-TOKEN": token },
      cache: "no-store",
    });
    if (response.status === 403) {
      clearCsrfToken();
      token = await fetchCsrfToken(true);
      response = await fetch(buildUrl("/auth/refresh"), {
        method: "POST",
        credentials: "include",
        headers: { "X-XSRF-TOKEN": token },
        cache: "no-store",
      });
    }
    if (response.status === 401) sessionRejectedListener?.();
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * El refresh es de un solo uso y repetirlo cierra todas las sesiones: dos
 * pestañas que renuevan a la vez deben turnarse para que la segunda envíe la
 * cookie ya rotada.
 */
async function refreshAcrossTabs(): Promise<boolean> {
  const locks = typeof navigator === "undefined" ? undefined : navigator.locks;
  return locks ? await locks.request("gtm-session-refresh", performRefresh) : performRefresh();
}

function tryRefreshOnce(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = refreshAcrossTabs().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type");
  const isJsonResponse = contentType?.includes("application/json");
  const payload = isJsonResponse ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const message =
      (payload && (payload.message || payload.error)) ||
      `Error HTTP ${response.status}`;
    throw new ApiClientError(message, response.status, payload);
  }

  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export async function apiClient<T>(
  path: string,
  { method = "GET", body, headers, cache = "no-store", signal }: ApiRequestOptions = {},
): Promise<T> {
  const normalizedMethod = method.toUpperCase() as HttpMethod;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const payload = isFormData || body === undefined ? body : JSON.stringify(body);

  const buildRequestHeaders = async (forceCsrf = false): Promise<Record<string, string>> => {
    const requestHeaders = buildHeaders(!isFormData, headers);
    if (!SAFE_METHODS.has(normalizedMethod)) {
      requestHeaders["X-XSRF-TOKEN"] = await fetchCsrfToken(forceCsrf);
    }
    return requestHeaders;
  };

  const send = (requestHeaders: Record<string, string>) =>
    fetch(buildUrl(path), {
      method: normalizedMethod,
      body: payload as BodyInit | null | undefined,
      headers: requestHeaders,
      credentials: "include",
      cache,
      signal,
    });

  let response = await send(await buildRequestHeaders());

  if (
    response.status === 403 &&
    !SAFE_METHODS.has(normalizedMethod) &&
    (await errorCode(response)) === "CSRF_INVALID"
  ) {
    // El token CSRF pudo caducar o rotar: se solicita uno nuevo y se reintenta una vez.
    // Un 403 por permisos no se repite: el resultado sería el mismo.
    clearCsrfToken();
    response = await send(await buildRequestHeaders(true));
  }

  if (await shouldAttemptRefresh(path, normalizedMethod, response)) {
    const refreshed = await tryRefreshOnce();
    if (refreshed) {
      response = await send(await buildRequestHeaders());
    }
  }

  return parseResponse<T>(response);
}

export async function apiDownload(path: string): Promise<Blob> {
  const request = () =>
    fetch(buildUrl(path), {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

  let response = await request();
  if (await shouldAttemptRefresh(path, "GET", response)) {
    const refreshed = await tryRefreshOnce();
    if (refreshed) {
      response = await request();
    }
  }

  if (!response.ok) {
    const contentType = response.headers.get("content-type");
    const payload = contentType?.includes("application/json")
      ? await response.json().catch(() => null)
      : null;
    const message =
      (payload && (payload.message || payload.error)) ||
      `Error HTTP ${response.status}`;
    throw new ApiClientError(message, response.status, payload);
  }

  return response.blob();
}

export { fetchCsrfToken };
