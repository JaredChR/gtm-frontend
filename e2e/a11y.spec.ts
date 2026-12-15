import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { loginThroughUi, registerTestUser } from "./support/users";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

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
    for (const path of ["/", "/auth/login", "/auth/registro", "/terminos"]) {
      await page.goto(path);
      await analyze(page, `${path} ES claro`);
    }
    await page.goto("/");
    await page.getByRole("button", { name: "English EN", exact: true }).click();
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    await page.waitForTimeout(350);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await analyze(page, "/ EN oscuro");
  });

  test("área autenticada sin violaciones axe, con reflow a 320 px y navegación por teclado", async ({
    page,
  }) => {
    const user = await registerTestUser("a11y");
    await loginThroughUi(page, user);
    await page.goto("/tareas");
    await page.getByLabel("Nueva tarea").fill("Tarea accesible");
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
