import { z } from "zod";

export const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";

export const envSchema = z
  .object({
    NEXT_PUBLIC_API_BASE_URL: z
      .string()
      .url()
      .default("http://localhost:2828/api/v2"),
    NEXT_PUBLIC_APP_ENV: z
      .enum(["development", "staging", "production"])
      .default("development"),
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: z
      .string()
      .default("")
      .describe("Client ID público opcional de Google OAuth"),
    NEXT_PUBLIC_GITHUB_CLIENT_ID: z
      .string()
      .default("")
      .describe("Client ID público opcional de GitHub OAuth"),
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: z
      .string()
      .min(1, "Falta NEXT_PUBLIC_TURNSTILE_SITE_KEY")
      .default(TURNSTILE_TEST_SITE_KEY)
      .describe("Site key pública de Cloudflare Turnstile"),
  })
  .superRefine((data, ctx) => {
    if (
      data.NEXT_PUBLIC_APP_ENV === "production" &&
      data.NEXT_PUBLIC_TURNSTILE_SITE_KEY === TURNSTILE_TEST_SITE_KEY
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["NEXT_PUBLIC_TURNSTILE_SITE_KEY"],
        message: "No se permite la clave de prueba de Turnstile en producción",
      });
    }
  });

export function parseEnv(raw: Record<string, string | undefined>) {
  return envSchema.safeParse({
    NEXT_PUBLIC_API_BASE_URL: raw.NEXT_PUBLIC_API_BASE_URL,
    NEXT_PUBLIC_APP_ENV: raw.NEXT_PUBLIC_APP_ENV,
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: raw.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    NEXT_PUBLIC_GITHUB_CLIENT_ID: raw.NEXT_PUBLIC_GITHUB_CLIENT_ID,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: raw.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  });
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
