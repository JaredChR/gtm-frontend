import { expect, test } from "@playwright/test";
import { loginThroughUi, registerTestUser } from "./support/users";

test.describe("Autenticación y sesión web", () => {
  test("una cookie inválida permite volver a entrar sin cargar datos privados", async ({ page, context }) => {
    await context.addCookies([{
      name: "gtm_session", value: "sesion-invalida", httpOnly: true,
      url: new URL("/", test.info().project.use.baseURL).href,
    }]);
    const privateRequests: string[] = [];
    page.on("request", request => {
      const path = new URL(request.url()).pathname;
      if (/^\/api\/v2\/(tareas|etiquetas|recordatorios)/.test(path)) privateRequests.push(path);
    });
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/auth\/login\?redirect=(%2F|\/)dashboard/);
    await expect(page.getByLabel("Correo electrónico")).toBeVisible();
    expect(privateRequests).toEqual([]);
  });

  test("QA-04/QA-05: protegidas redirigen a login y la sesión usa cookies HttpOnly", async ({
    page,
    context,
  }) => {
    await page.goto("/tareas");
    await page.waitForURL(/\/auth\/login\?redirect=(%2F|\/)tareas/);

    const user = await registerTestUser("auth");
    await page.getByLabel("Correo electrónico").fill(user.email);
    await page.getByLabel("Contraseña", { exact: true }).fill("PasswordIncorrecta1!");
    const rejectedLogin = page.waitForResponse(response =>
      response.url().endsWith("/api/v2/auth/login") && response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Entrar" }).click();
    const loginError = await rejectedLogin;
    expect(loginError.status()).toBe(401);
    const errorBody = await loginError.json();
    expect(errorBody).toMatchObject({ success: false, message: expect.stringMatching(/\S/) });
    expect(errorBody.data ?? null).toBeNull();
    if ("codigo" in errorBody) {
      expect(errorBody.codigo).toBe("AUTH_INVALID_CREDENTIALS");
    }
    await expect(page.getByText("Credenciales inválidas.")).toBeVisible();

    await page.getByLabel("Contraseña", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await page.waitForURL("**/tareas");
    await expect(page.getByRole("heading", { name: "Mis tareas", exact: true })).toBeVisible();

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
    await expect(page.getByRole("heading", { name: "Mis tareas", exact: true })).toBeVisible();
  });

  test("con el acceso de 15 minutos caducado se renueva la sesión sin volver a entrar", async ({ page, context }) => {
    const user = await registerTestUser("renew");
    await loginThroughUi(page, user);

    await context.clearCookies({ name: "gtm_session" });
    await page.goto("/tareas");

    await expect(page.getByRole("heading", { name: "Mis tareas", exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\/tareas$/);
    expect((await context.cookies()).some((cookie) => cookie.name === "gtm_session")).toBe(true);
  });

  test("cerrar otra sesión no expulsa a la que la cerró", async ({ page, browser }) => {
    const user = await registerTestUser("two-devices");
    const other = await browser.newContext();
    const otherPage = await other.newPage();
    await loginThroughUi(otherPage, user);
    await loginThroughUi(page, user);

    await page.goto("/perfil");
    await page.getByRole("button", { name: "Cerrar las demás", exact: true }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: /^Cerrar/ }).last().click();
    await expect(page.getByRole("button", { name: "Cerrar las demás", exact: true })).toHaveCount(0);

    // El otro dispositivo intenta renovar y sale; no debe contar como un robo.
    await other.clearCookies({ name: "gtm_session" });
    await otherPage.goto("/tareas");
    await otherPage.waitForURL(/\/auth\/login/);
    await other.close();

    await page.context().clearCookies({ name: "gtm_session" });
    await page.goto("/tareas");
    await expect(page.getByRole("heading", { name: "Mis tareas", exact: true })).toBeVisible();
  });

  test("QA-06: revocar todas las sesiones expulsa del área protegida", async ({ page }) => {
    const user = await registerTestUser("revoke");
    await loginThroughUi(page, user);

    await page.getByRole("link", { name: /^Perfil y seguridad:/ }).click();
    await page.waitForURL("**/perfil");
    await expect(page.getByRole("heading", { name: "Sesiones activas" })).toBeVisible();
    await page.getByRole("button", { name: "Cerrar todas", exact: true }).click();
    const confirm = page.getByRole("alertdialog", { name: "¿Cerrar todas las sesiones?" });
    await confirm.getByRole("button", { name: "Cerrar todas", exact: true }).click();
    await page.waitForURL(/\/auth\/login/);

    await page.goto("/dashboard");
    await page.waitForURL(/\/auth\/login\?redirect=(%2F|\/)dashboard/);
  });

  test("QA-24: idioma ES/EN y tema claro/oscuro persisten tras recargar", async ({ page }) => {
    const user = await registerTestUser("prefs");
    await loginThroughUi(page, user);

    await page.getByRole("button", { name: "English EN", exact: true }).click();
    await expect(page.getByRole("link", { name: "My tasks", exact: true })).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: /^Good (morning|afternoon|evening)/ }),
    ).toBeVisible();

    const toggle = page.getByRole("button", { name: "Switch to dark mode" });
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.reload();
    await expect(page.getByRole("link", { name: "Today", exact: true })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Español ES", exact: true }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: /^Buen(os|as) (días|tardes|noches)/ }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Cambiar a modo claro" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });
});
