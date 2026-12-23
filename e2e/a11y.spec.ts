import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { loginThroughUi, registerTestUser } from "./support/users";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoHorizontalOverflow(page: Page) {
  // El ancho útil excluye el espacio reservado por scrollbar-gutter: stable.
  const overflow = () =>
    page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - Math.round(root.getBoundingClientRect().width);
    });
  await expect.poll(overflow).toBeLessThanOrEqual(0);
}

async function analyze(page: Page, label: string) {
  // Espera a que terminen transiciones de tema/color antes de medir contraste.
  await page.waitForTimeout(350);
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const summary = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => ({
      target: node.target,
      summary: node.failureSummary,
    })),
  }));
  expect(summary, `Violaciones axe en ${label}: ${JSON.stringify(summary, null, 2)}`).toEqual([]);
}

test.describe("GTM-QA-006 - accesibilidad WCAG 2.2 AA", () => {
  test("páginas públicas sin violaciones axe en ES/EN y temas claro/oscuro", async ({ page }) => {
    const accountPages = ["/auth/login", "/auth/registro", "/auth/recuperar-contrasena"];
    for (const path of ["/", ...accountPages, "/terminos", "/no-existe"]) {
      await page.goto(path);
      await analyze(page, `${path} ES claro`);
    }
    await page.goto("/");
    await page.getByRole("button", { name: "English EN", exact: true }).click();
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    await page.waitForTimeout(350);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await analyze(page, "/ EN oscuro");
    for (const path of accountPages) {
      await page.goto(path);
      await analyze(page, `${path} EN oscuro`);
    }
  });

  test("una dirección inexistente responde 404 y ofrece volver", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const response = await page.goto("/no-existe");
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle("Esta página no está en la agenda — GTM");
    await expectNoHorizontalOverflow(page);
    await page.getByRole("link", { name: "Volver al inicio" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("recuperación de contraseña desde el acceso a 320 px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/auth/login");
    await page.getByRole("link", { name: "¿Olvidaste tu contraseña?" }).click();
    await expect(page).toHaveURL(/\/auth\/recuperar-contrasena$/);
    await expect(page.getByRole("banner").getByRole("button", { name: "Menú" })).toHaveCount(0);
    await page.getByRole("button", { name: "Enviar enlace" }).click();
    const email = page.getByLabel("Correo electrónico");
    await expect(email).toBeFocused();
    await expect(email).toHaveAccessibleDescription("Ingresa un correo electrónico válido");
    await expectNoHorizontalOverflow(page);
    await email.fill(`recovery-${Date.now()}@example.invalid`);
    await email.press("Enter");
    await expect(page.getByRole("heading", { name: "Revisa tu correo" })).toBeFocused();
    await analyze(page, "confirmación de recuperación a 320 px");
    await expectNoHorizontalOverflow(page);
    await page.getByRole("link", { name: "Volver al inicio de sesión" }).click();
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test("agenda de solo lectura con control de reproducción a 320 px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("main").getByRole("link", { name: "Ver la agenda" }).click();
    const agenda = page.getByRole("figure", { name: /Vista previa de la agenda/ });
    const control = agenda.getByRole("button");
    await expect(control).toHaveAccessibleName("Reproducir demostración");
    const fields = agenda.locator("input, select, textarea, [contenteditable], [draggable]");
    await expect(fields).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
    await control.press("Enter");
    await expect(agenda.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
    await control.press("Space");
    await expect(control).toHaveAccessibleName("Reproducir demostración");
    await expect(control).toBeFocused();
  });

  test("menú móvil por teclado y registro sin desbordamiento", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Menú", exact: true });
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.click();
    await page.getByRole("banner").getByRole("link", { name: "Crear cuenta" }).click();
    await expect(page.locator("#displayName")).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("área autenticada sin violaciones axe, con reflow a 320 px y navegación por teclado", async ({
    page,
  }) => {
    const user = await registerTestUser("a11y");
    await loginThroughUi(page, user);
    await page.goto("/tareas");
    await page.getByRole("banner").getByRole("button", { name: "Nueva tarea" }).click();
    await page.getByRole("dialog").getByLabel("Título").fill("Tarea accesible");
    await page.getByRole("button", { name: "Crear tarea" }).click();
    const taskLink = page.getByRole("link", { name: "Tarea accesible" });
    await expect(taskLink).toBeVisible();
    const taskHref = await taskLink.getAttribute("href");

    const protectedPaths = [
      "/dashboard",
      "/tareas",
      taskHref ?? "/tareas",
      "/calendario",
      "/etiquetas",
      "/perfil",
    ];
    for (const path of protectedPaths) {
      await page.goto(path);
      if (path === "/perfil") {
        // La última sección entra con retraso: medir el color final, sin opacidad parcial.
        await page.locator("#perfil-eliminar").evaluate(async (section) => {
          await Promise.allSettled(section.getAnimations().map((animation) => animation.finished));
        });
      }
      await analyze(page, `${path} ES claro`);
    }

    await page.goto("/dashboard");
    await page.getByRole("button", { name: "English EN", exact: true }).click();
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    await page.waitForTimeout(350);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await analyze(page, "/dashboard EN oscuro");

    await page.setViewportSize({ width: 320, height: 800 });
    for (const path of ["/", "/auth/login", "/dashboard", "/tareas", "/calendario", "/perfil"]) {
      await page.goto(path);
      if (path === "/calendario") {
        const grid = page.getByRole("grid");
        await expect(grid).toHaveAccessibleName(/\S/);
        const selected = grid.getByRole("gridcell", { selected: true });
        await selected.focus();
        const initialDay = await selected.getAttribute("data-day");
        expect(initialDay).toBeTruthy();
        await page.keyboard.press("ArrowRight");
        await expect(selected).not.toHaveAttribute("data-day", initialDay!);
        await expect(selected).toBeFocused();
        await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
        await page.keyboard.press("ArrowLeft");
        await expect(selected).toHaveAttribute("data-day", initialDay!);
        await expect(selected).toBeFocused();
        await analyze(page, "/calendario 320px EN oscuro");
      }
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        overflow.scrollWidth,
        `Desbordamiento horizontal en ${path}: ${JSON.stringify(overflow)}`,
      ).toBeLessThanOrEqual(overflow.innerWidth + 1);
    }
    await page.goto("/dashboard");
    await analyze(page, "/dashboard 320px EN oscuro");
  });

  test("enlace de salto, foco visible, errores asociados y movimiento reducido", async ({
    page,
  }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Saltar al contenido principal" });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();
    const focusStyle = await skipLink.evaluate((element) => {
      const style = getComputedStyle(element);
      return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
    });
    expect(focusStyle.outlineStyle).not.toBe("none");
    expect(Number.parseFloat(focusStyle.outlineWidth)).toBeGreaterThan(0);

    await page.keyboard.press("Enter");
    await expect(page.locator("#contenido-principal")).toBeFocused();

    await page.goto("/auth/login");
    await page.getByRole("button", { name: "Entrar" }).click();
    const email = page.getByLabel("Correo electrónico");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAttribute("aria-describedby", "login-email-error");
    await expect(page.locator("#login-email-error")).toContainText("correo electrónico válido");
    const password = page.getByLabel("Contraseña", { exact: true });
    await expect(password).toHaveAttribute("aria-invalid", "true");
    await expect(password).toHaveAttribute("aria-describedby", "login-password-error");
    await expect(page.locator("#login-password-error")).toContainText("al menos 8 caracteres");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const maxTransitionMs = await page.evaluate(() => {
      const toMilliseconds = (value: string) =>
        value.split(",").map((part) => {
          const trimmed = part.trim();
          if (trimmed.endsWith("ms")) return Number.parseFloat(trimmed);
          if (trimmed.endsWith("s")) return Number.parseFloat(trimmed) * 1000;
          return 0;
        });
      const elements = Array.from([document.body, document.querySelector("header")]).filter(
        (element): element is HTMLElement => element !== null,
      );
      return Math.max(
        ...elements.flatMap((element) =>
          toMilliseconds(getComputedStyle(element).transitionDuration),
        ),
      );
    });
    expect(maxTransitionMs).toBeLessThanOrEqual(1);
  });
});
