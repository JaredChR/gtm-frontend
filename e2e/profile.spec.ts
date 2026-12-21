import { expect, test } from "@playwright/test";
import { E2E_PASSWORD, loginThroughUi, registerTestUser } from "./support/users";

test.describe("Perfil y seguridad de cuenta", () => {
  test("editar perfil y cambiar contraseña revoca la sesión y permite entrar con la nueva", async ({
    page,
  }) => {
    const user = await registerTestUser("profile");
    await loginThroughUi(page, user);

    await page.getByRole("link", { name: /Perfil y seguridad/ }).click();
    await page.waitForURL("**/perfil");
    await expect(page.getByRole("heading", { level: 1, name: "Perfil y seguridad" })).toBeVisible();

    await page.locator("#profile-display-name").fill("Nombre Actualizado");
    await page.locator("#profile-timezone").selectOption("Europe/Madrid");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Perfil actualizado correctamente.")).toBeVisible();
    await expect(page.getByRole("main").getByText("Nombre Actualizado", { exact: true })).toBeVisible();
    await expect(page.locator("#profile-timezone")).toHaveValue("Europe/Madrid");

    const newPassword = "NuevaPassword2!";
    await page.locator("#profile-current-password").fill(E2E_PASSWORD);
    await page.locator("#profile-new-password").fill(newPassword);
    await page.locator("#profile-confirm-password").fill(newPassword);
    await page.getByRole("button", { name: "Cambiar contraseña" }).click();
    await expect(
      page.getByText("Contraseña actualizada. Inicia sesión nuevamente."),
    ).toBeVisible();

    await page.getByRole("link", { name: "Volver al inicio de sesión" }).click();
    await page.waitForURL("**/auth/login");
    await page.getByLabel("Correo electrónico").fill(user.email);
    await page.getByLabel("Contraseña", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("Credenciales inválidas.")).toBeVisible();

    await page.getByLabel("Contraseña", { exact: true }).fill(newPassword);
    await page.getByRole("button", { name: "Entrar" }).click();
    await page.waitForURL("**/dashboard");
    await expect(page.getByRole("heading", { level: 1, name: /^Buen(os|as) (días|tardes|noches)/ })).toBeVisible();
  });

  test("eliminar cuenta cierra la sesión y bloquea el acceso posterior", async ({ page }) => {
    const user = await registerTestUser("delete");
    await loginThroughUi(page, user);
    await page.goto("/perfil");
    await expect(page.getByRole("heading", { level: 1, name: "Perfil y seguridad" })).toBeVisible();
    await page.getByRole("button", { name: "Eliminar cuenta", exact: true }).click();

    await page.locator("#delete-account-password").fill(user.password);
    await page
      .getByLabel("Confirmo que deseo eliminar mi cuenta permanentemente")
      .check();
    await page.getByRole("button", { name: "Eliminar cuenta para siempre" }).click();
    await page.waitForURL((url) => url.pathname === "/");

    await page.goto("/dashboard");
    await page.waitForURL(/\/auth\/login\?redirect=(%2F|\/)dashboard/);

    await page.getByLabel("Correo electrónico").fill(user.email);
    await page.getByLabel("Contraseña", { exact: true }).fill(user.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("Credenciales inválidas.")).toBeVisible();
  });
});
