import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { loginThroughUi, registerTestUser } from "./support/users";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const overflow = () =>
    page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - Math.round(root.getBoundingClientRect().width);
    });
  await expect
    .poll(overflow, { message: `Desbordamiento horizontal en ${label}` })
    .toBeLessThanOrEqual(0);
}

async function expectNoAxeViolations(page: Page, label: string) {
  await page.waitForTimeout(350);
  // Medir los colores finales: a media animación la opacidad parcial falsea el contraste.
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
        .map((animation) => animation.finished),
    ),
  );
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const summary = results.violations.map((violation) => ({
    id: violation.id,
    targets: violation.nodes.map((node) => node.target),
  }));
  expect(summary, `Violaciones axe en ${label}: ${JSON.stringify(summary)}`).toEqual([]);
}

test.describe("GTM-QA-006 - zoom al 200 % y teclado en diálogos", () => {
  test("zoom al 200 % (640 CSS px) sin pérdida de contenido en ES y EN", async ({ page }) => {
    // Un navegador de 1280 px con zoom al 200 % ofrece 640 CSS px de ancho
    // (WCAG 1.4.4 y 1.4.10). El alto equivale a 720 px a ese zoom.
    await page.setViewportSize({ width: 640, height: 360 });
    const user = await registerTestUser("a11y-zoom");
    await loginThroughUi(page, user);

    const paths = ["/dashboard", "/tareas", "/calendario", "/etiquetas", "/perfil"];
    for (const path of paths) {
      await page.goto(path);
      await expectNoHorizontalOverflow(page, `${path} ES a 200 %`);
      await expectNoAxeViolations(page, `${path} ES a 200 %`);
    }

    // Por debajo de 1024 px las preferencias viven en el diálogo «Más opciones».
    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Más", exact: true }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "English EN", exact: true })
      .click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.keyboard.press("Escape");
    for (const path of paths) {
      await page.goto(path);
      await expectNoHorizontalOverflow(page, `${path} EN a 200 %`);
    }
  });

  test("diálogo de edición: foco contenido, Escape y devolución del foco", async ({ page }) => {
    const user = await registerTestUser("a11y-dialog");
    await loginThroughUi(page, user);
    await page.goto("/tareas");
    await page.getByRole("banner").getByRole("button", { name: "Nueva tarea" }).click();
    await page.getByRole("dialog").getByLabel("Título").fill("Tarea para el diálogo");
    await page.getByRole("button", { name: "Crear tarea" }).click();
    await page.getByRole("link", { name: "Tarea para el diálogo" }).click();
    await page.waitForURL(/\/tareas\/\d+$/);

    const trigger = page.getByRole("button", { name: "Editar", exact: true });
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName(/\S/);
    await expect(dialog.locator(":focus")).toHaveCount(1);

    // El foco nunca debe caer en el contenido de fondo (inerte). Con un
    // <dialog> modal nativo, tras el último control el foco pasa un instante a
    // la interfaz del navegador (activeElement = body) y vuelve a entrar.
    const focusLeaksToBackground = () =>
      page.evaluate(() => {
        const active = document.activeElement;
        if (!active || active === document.body) return false;
        return !active.closest('[role="dialog"]');
      });
    for (const key of ["Tab", "Shift+Tab"]) {
      for (let i = 0; i < 40; i += 1) {
        await page.keyboard.press(key);
        expect(await focusLeaksToBackground(), `${key} ${i + 1} enfocó el fondo`).toBe(false);
      }
    }
    // Tras recorrer el ciclo, el foco debe volver a estar dentro del diálogo.
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(dialog.locator(":focus")).toHaveCount(1);

    await expectNoAxeViolations(page, "diálogo de edición");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
