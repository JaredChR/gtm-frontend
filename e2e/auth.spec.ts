import { expect, test } from "@playwright/test";
import { loginThroughUi, registerTestUser } from "./support/users";

test.describe("Autenticación y sesión web", () => {
  test("QA-04/QA-05: protegidas redirigen a login y la sesión usa cookies HttpOnly", async ({
    page,
    context,
  }) => {
    await page.goto("/tareas");
    await page.waitForURL(/\/auth\/login\?redirect=(%2F|\/)tareas/);

    const user = await registerTestUser("auth");
    await page.getByLabel("Correo electrónico").fill(user.email);
    await page.getByLabel("Contraseña", { exact: true }).fill("PasswordIncorrecta1!");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("Credenciales inválidas.")).toBeVisible();

    await page.getByLabel("Contraseña", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await page.waitForURL("**/tareas");
    await expect(page.getByRole("heading", { name: "Tus tareas y pendientes" })).toBeVisible();

    const cookies = await context.cookies();
    const session = cookies.find((cookie) => cookie.name === "gtm_session");
    const refresh = cookies.find((cookie) => cookie.name === "gtm_refresh");
    expect(session?.httpOnly).toBe(true);
    expect(refresh?.httpOnly).toBe(true);
    expect(session?.sameSite).toBe("Lax");

    const storage = await page.evaluate(() => ({
      local: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
    }));
    expect(storage.local).not.toContain("gtm_access_token");
    expect(storage.local).not.toContain("gtm_refresh_token");
    expect(storage.session).not.toContain("gtm_access_token");
    expect(storage.session).not.toContain("gtm_refresh_token");

    await page.reload();
    await expect(page.getByRole("heading", { name: "Tus tareas y pendientes" })).toBeVisible();
  });

  test("QA-06: revocar todas las sesiones expulsa del área protegida", async ({ page }) => {
    const user = await registerTestUser("revoke");
    await loginThroughUi(page, user);

    await page.getByRole("link", { name: "Perfil", exact: true }).click();
    await page.waitForURL("**/perfil");
    await expect(page.getByRole("heading", { name: "Sesiones activas" })).toBeVisible();
    await page.getByRole("button", { name: "Cerrar todas las sesiones" }).click();
    await page.waitForURL(/\/auth\/login/);

    await page.goto("/dashboard");
    await page.waitForURL(/\/auth\/login\?redirect=(%2F|\/)dashboard/);
  });

  test("QA-24: idioma ES/EN y tema claro/oscuro persisten tras recargar", async ({ page }) => {
    const user = await registerTestUser("prefs");
    await loginThroughUi(page, user);

    await page.getByRole("button", { name: "English EN", exact: true }).click();
    await expect(page.getByRole("link", { name: "Tasks", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Today's summary" })).toBeVisible();

    const toggle = page.getByRole("button", { name: "Switch to dark mode" });
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.reload();
    await expect(page.getByRole("link", { name: "Dashboard", exact: true })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Español ES", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Resumen de hoy" })).toBeVisible();
    await page.getByRole("button", { name: "Cambiar a modo claro" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });
});
