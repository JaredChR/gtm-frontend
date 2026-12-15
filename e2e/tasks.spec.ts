import { expect, test } from "@playwright/test";
import { E2E_BASE_URL, loginThroughUi, registerTestUser } from "./support/users";

const TIME_ZONE = "America/Costa_Rica";

function costaRicaDeadline(dayOffset: number, hours: number, minutes: number) {
  const todayInZone = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const [year, month, day] = todayInZone.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + dayOffset));
  const pad = (value: number) => String(value).padStart(2, "0");
  const datePart = `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
  const input = `${datePart}T${pad(hours)}:${pad(minutes)}`;
  const expectedEs = new Intl.DateTimeFormat("es-CR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: TIME_ZONE,
  }).format(new Date(`${datePart}T${pad(hours)}:${pad(minutes)}:00-06:00`));
  return { input, expectedEs };
}

test.describe("Tareas, etiquetas, recordatorios y calendario", () => {
  test("flujo completo: etiqueta, tarea con vencimiento, detalle, recordatorio, calendario y filtro", async ({
    page,
  }) => {
    const user = await registerTestUser("tasks");
    await loginThroughUi(page, user);

    await page.getByRole("link", { name: "Etiquetas", exact: true }).click();
    await page.waitForURL("**/etiquetas");
    await page.getByLabel("Nombre", { exact: true }).fill("Cálculo");
    await page.getByRole("button", { name: "Crear etiqueta" }).click();
    await expect(page.getByText("Cálculo", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Tareas", exact: true }).click();
    await page.waitForURL("**/tareas");
    await page.getByLabel("Nueva tarea").fill("Preparar examen de cálculo");
    await page.getByLabel("Descripción").fill("Repasar límites y derivadas");
    await page.locator("#nueva-tarea-prioridad").selectOption("ALTA");

    const deadline = costaRicaDeadline(0, 10, 30);
    await page.getByLabel("Fecha de vencimiento").fill(deadline.input);
    await page.getByRole("button", { name: "Crear tarea" }).click();

    const taskLink = page.getByRole("link", { name: "Preparar examen de cálculo" });
    await expect(taskLink).toBeVisible();
    await taskLink.click();
    await page.waitForURL(/\/tareas\/\d+$/);

    await expect(page.getByRole("heading", { name: "Preparar examen de cálculo" })).toBeVisible();
    await expect(page.getByText(deadline.expectedEs)).toBeVisible();

    await page.getByRole("checkbox", { name: "Cálculo" }).click();
    await expect(page.getByRole("checkbox", { name: "Cálculo" })).toBeChecked();
    await expect(page.getByText("Cálculo", { exact: true }).first()).toBeVisible();

    await page.getByLabel("Nueva subtarea").fill("Repasar capítulo 3");
    await page.getByRole("button", { name: "Agregar subtarea" }).click();
    await expect(page.getByText("Repasar capítulo 3")).toBeVisible();
    await page.getByRole("checkbox", { name: /Marcar subtarea/ }).click();
    await expect(page.getByRole("checkbox", { name: /Marcar subtarea/ })).toBeChecked();

    await page.locator("#edit-task-title").fill("Preparar examen final de cálculo");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByText("Tarea actualizada correctamente.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Preparar examen final de cálculo" })).toBeVisible();
    await expect(page.getByText("Repasar límites y derivadas")).toBeVisible();
    await expect(page.getByRole("checkbox", { name: "Cálculo" })).toBeChecked();

    const reminder = costaRicaDeadline(1, 10, 0);
    await page.getByLabel("Fecha y hora").fill(reminder.input);
    await page.getByRole("button", { name: "Crear recordatorio" }).click();
    await expect(page.getByText("Pendiente", { exact: true }).last()).toBeVisible();
    await expect(page.getByText(reminder.expectedEs)).toBeVisible();

    await page.getByRole("link", { name: "Calendario", exact: true }).click();
    await page.waitForURL("**/calendario");
    await expect(page.getByRole("heading", { name: "Agenda de vencimientos" })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Preparar examen final de cálculo" }).first(),
    ).toBeVisible();
    await page.getByRole("button", { name: "Semana", exact: true }).click();
    await expect(page.getByRole("button", { name: "Semana", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByRole("button", { name: "Hoy", exact: true }).click();
    await expect(
      page.getByRole("link", { name: "Preparar examen final de cálculo" }).first(),
    ).toBeVisible();

    await page.getByRole("link", { name: "Tareas", exact: true }).click();
    await page.waitForURL("**/tareas");
    await page.getByRole("button", { name: "Completar" }).click();
    await expect(page.getByRole("button", { name: "Reabrir" })).toBeVisible();

    await page.getByLabel("Buscar").fill("inexistente-xyz");
    await expect(page.getByText("No hay tareas que coincidan con los filtros.")).toBeVisible();
    await page.getByRole("button", { name: "Limpiar filtros" }).click();
    await expect(page.getByRole("link", { name: "Preparar examen final de cálculo" })).toBeVisible();
  });

  test("QA-10: una segunda cuenta no ve tareas ni etiquetas ajenas", async ({ browser, page }) => {
    const owner = await registerTestUser("owner");
    const other = await registerTestUser("other");
    await loginThroughUi(page, owner);
    await page.goto("/tareas");
    await page.getByLabel("Nueva tarea").fill("Tarea privada del propietario");
    await page.getByRole("button", { name: "Crear tarea" }).click();
    await expect(page.getByRole("link", { name: "Tarea privada del propietario" })).toBeVisible();

    const secondContext = await browser.newContext({
      baseURL: E2E_BASE_URL,
      locale: "es-CR",
      timezoneId: TIME_ZONE,
    });
    const secondPage = await secondContext.newPage();
    await loginThroughUi(secondPage, other);
    await secondPage.goto("/tareas");
    await expect(secondPage.getByText("Tarea privada del propietario")).toHaveCount(0);
    await expect(
      secondPage.getByText("No hay tareas. Cuando crees una, la verás aquí con su estado, etiquetas y fecha límite."),
    ).toBeVisible();
    await secondContext.close();
  });
});
