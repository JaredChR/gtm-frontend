import { request, type Page } from "@playwright/test";

export const E2E_BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:3000";
export const E2E_API_URL = process.env.E2E_API_URL ?? "http://localhost:2828/api/v2";
export const E2E_PASSWORD = "PasswordSegura1!";

export interface TestUser {
  email: string;
  password: string;
  displayName: string;
}

let sequence = 0;

export async function registerTestUser(prefix = "e2e", zonaHoraria = "America/Costa_Rica"): Promise<TestUser> {
  sequence += 1;
  const unique = `${Date.now()}-${process.pid}-${sequence}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `${prefix}-${unique}@example.com`;
  const password = E2E_PASSWORD;
  const displayName = `Estudiante ${prefix}`;
  const api = await request.newContext();
  try {
    const csrfResponse = await api.get(`${E2E_API_URL}/auth/csrf`);
    if (!csrfResponse.ok()) {
      throw new Error(`No se obtuvo CSRF para preparar usuario: HTTP ${csrfResponse.status()}`);
    }
    const csrfPayload = await csrfResponse.json();
    const csrfToken = csrfPayload?.data?.token;
    if (typeof csrfToken !== "string" || !csrfToken) {
      throw new Error("Respuesta CSRF sin token al preparar usuario E2E");
    }
    const registerResponse = await api.post(`${E2E_API_URL}/auth/registro`, {
      headers: { "X-XSRF-TOKEN": csrfToken },
      data: {
        email,
        password,
        nombreUsuario: displayName,
        zonaHoraria,
        turnstileToken: "e2e-turnstile-token",
      },
    });
    if (registerResponse.status() !== 201) {
      throw new Error(
        `No se pudo registrar usuario E2E: HTTP ${registerResponse.status()} ${await registerResponse.text()}`,
      );
    }
    return { email, password, displayName };
  } finally {
    await api.dispose();
  }
}

export async function loginThroughUi(
  page: Page,
  user: Pick<TestUser, "email" | "password">,
): Promise<void> {
  await page.goto("/auth/login");
  await page.getByLabel("Correo electrónico").fill(user.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/dashboard");
  await page.getByRole("heading", { level: 1, name: /^Buen(os|as) (días|tardes|noches)/ }).waitFor();
}
