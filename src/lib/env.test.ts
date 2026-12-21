import { describe, expect, it } from "vitest";
import { parseEnv, TURNSTILE_TEST_SITE_KEY } from "./env";

describe("parseEnv", () => {
  it("usa valores seguros de desarrollo cuando faltan variables opcionales", () => {
    const result = parseEnv({ NEXT_PUBLIC_APP_ENV: "development" });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.NEXT_PUBLIC_API_BASE_URL).toBe("http://localhost:2828/api/v2");
      expect(result.data.NEXT_PUBLIC_GOOGLE_CLIENT_ID).toBe("");
      expect(result.data.NEXT_PUBLIC_GITHUB_CLIENT_ID).toBe("");
      expect(result.data.NEXT_PUBLIC_TURNSTILE_SITE_KEY).toBe(TURNSTILE_TEST_SITE_KEY);
    }
  });

  it("rechaza la clave de prueba de Turnstile en producción", () => {
    const result = parseEnv({
      NEXT_PUBLIC_APP_ENV: "production",
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: TURNSTILE_TEST_SITE_KEY,
    });

    expect(result.success).toBe(false);
  });

  it("rechaza una URL de API inválida y un entorno desconocido", () => {
    expect(parseEnv({ NEXT_PUBLIC_API_BASE_URL: "no-es-una-url" }).success).toBe(false);
    expect(parseEnv({ NEXT_PUBLIC_APP_ENV: "qa" }).success).toBe(false);
    expect(parseEnv({ NEXT_PUBLIC_TURNSTILE_SITE_KEY: "" }).success).toBe(false);
  });

  it("acepta una configuración de producción con site key propia", () => {
    const result = parseEnv({
      NEXT_PUBLIC_APP_ENV: "production",
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: "0x4AAAAAAAtest-production-key",
    });

    expect(result.success).toBe(true);
  });
});
