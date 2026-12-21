// Validación sin dependencias: este módulo llega a todas las rutas a través del
// cliente HTTP y una librería de esquemas añadía ~25-30 KiB gzip a cada página.
export const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";

const APP_ENVS = ["development", "staging", "production"] as const;

export interface Env {
  NEXT_PUBLIC_API_BASE_URL: string;
  NEXT_PUBLIC_APP_ENV: (typeof APP_ENVS)[number];
  /** Client ID público y opcional de Google OAuth. */
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: string;
  /** Client ID público y opcional de GitHub OAuth. */
  NEXT_PUBLIC_GITHUB_CLIENT_ID: string;
  /** Site key pública de Cloudflare Turnstile. */
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: string;
}

export type EnvResult = { success: true; data: Env } | { success: false; error: string[] };

function isUrl(value: string) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/** Los valores ausentes toman el predeterminado; una cadena vacía no se considera ausente. */
export function parseEnv(raw: Record<string, string | undefined>): EnvResult {
  const data = {
    NEXT_PUBLIC_API_BASE_URL: raw.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:2828/api/v2",
    NEXT_PUBLIC_APP_ENV: raw.NEXT_PUBLIC_APP_ENV ?? "development",
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: raw.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "",
    NEXT_PUBLIC_GITHUB_CLIENT_ID: raw.NEXT_PUBLIC_GITHUB_CLIENT_ID ?? "",
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: raw.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? TURNSTILE_TEST_SITE_KEY,
  };
  const error: string[] = [];
  if (!isUrl(data.NEXT_PUBLIC_API_BASE_URL)) {
    error.push("NEXT_PUBLIC_API_BASE_URL debe ser una URL válida");
  }
  if (!(APP_ENVS as readonly string[]).includes(data.NEXT_PUBLIC_APP_ENV)) {
    error.push(`NEXT_PUBLIC_APP_ENV debe ser ${APP_ENVS.join(", ")}`);
  }
  if (data.NEXT_PUBLIC_TURNSTILE_SITE_KEY.length === 0) {
    error.push("Falta NEXT_PUBLIC_TURNSTILE_SITE_KEY");
  } else if (
    data.NEXT_PUBLIC_APP_ENV === "production" &&
    data.NEXT_PUBLIC_TURNSTILE_SITE_KEY === TURNSTILE_TEST_SITE_KEY
  ) {
    error.push("No se permite la clave de prueba de Turnstile en producción");
  }
  return error.length > 0 ? { success: false, error } : { success: true, data: data as Env };
}

// Cada variable debe leerse con una referencia estática `process.env.NEXT_PUBLIC_*`
// para que Next.js la sustituya en el bundle cliente. Pasar `process.env` completo
// a parseEnv deja el objeto vacío en el navegador y hace caer los valores por defecto.
const parsed = parseEnv({
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  NEXT_PUBLIC_GITHUB_CLIENT_ID: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
});

if (!parsed.success) {
  console.error("Error al validar las variables de entorno", parsed.error);
  throw new Error("Variables de entorno inválidas para el frontend");
}

export const env = parsed.data;
