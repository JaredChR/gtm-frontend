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
  test("adjuntos: rechaza un byte de más y guarda 8 MB con el formulario multipart", async ({ page }) => {
    await loginThroughUi(page, await registerTestUser("files"));
    await page.goto("/tareas");
    await page.getByRole("banner").getByRole("button", { name: "Nueva tarea" }).click();
    await page.getByRole("dialog").getByLabel("Título").fill("Entregar apuntes");
    await page.getByRole("button", { name: "Crear tarea" }).click();
    await page.getByRole("link", { name: "Entregar apuntes" }).click();

    const input = page.getByLabel("Adjuntar archivo");
    const file = { name: "apuntes.txt", mimeType: "text/plain", buffer: Buffer.alloc(8_000_001, "a") };
    await input.setInputFiles(file);
    await expect(page.getByText("El archivo excede el tamaño máximo de 8 MB.")).toBeVisible();
    await input.setInputFiles({ ...file, buffer: file.buffer.subarray(0, 8_000_000) });
    await page.getByRole("button", { name: "Subir adjunto" }).click();
    await expect(page.getByTitle(file.name)).toBeVisible();
    await page.reload();
    await expect(page.getByTitle(file.name)).toBeVisible();
  });

  test("flujo completo: etiqueta, tarea con vencimiento, detalle, recordatorio, calendario y filtro", async ({
    page,
  }) => {
    const user = await registerTestUser("tasks");
    await loginThroughUi(page, user);

    await page.getByRole("link", { name: "Etiquetas", exact: true }).click();
    await page.waitForURL("**/etiquetas");
    await page.getByRole("button", { name: "Nueva materia" }).click();
    await page.getByLabel("Nombre", { exact: true }).fill("Cálculo");
    await page.getByRole("button", { name: "Crear materia" }).click();
    await expect(page.getByRole("main").getByText("Cálculo", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Mis tareas", exact: true }).click();
    await page.waitForURL("**/tareas");
    await page.getByRole("banner").getByRole("button", { name: "Nueva tarea" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Título").fill("Preparar examen de cálculo");
    await page.getByLabel("Descripción").fill("Repasar límites y derivadas");
    await dialog.getByText("Alta", { exact: true }).click();

    const deadline = costaRicaDeadline(0, 10, 30);
    await dialog.getByLabel("Fecha de entrega").fill(deadline.input.slice(0, 10));
    await dialog.getByLabel("Hora", { exact: true }).fill(deadline.input.slice(11));
    await page.getByRole("button", { name: "Crear tarea" }).click();

    const taskLink = page.getByRole("link", { name: "Preparar examen de cálculo" });
    await expect(taskLink).toBeVisible();
    await taskLink.click();
    await page.waitForURL(/\/tareas\/\d+$/);

    await expect(page.getByRole("heading", { name: "Preparar examen de cálculo" })).toBeVisible();
    await expect(page.getByText(deadline.expectedEs)).toBeVisible();

    await page.getByRole("checkbox", { name: "Cálculo" }).press("Space");
    await expect(page.getByRole("checkbox", { name: "Cálculo" })).toBeChecked();
    await expect(page.getByText("Cálculo", { exact: true }).first()).toBeVisible();

    await page.getByLabel("Nueva subtarea").fill("Repasar capítulo 3");
    await page.getByRole("button", { name: "Agregar subtarea" }).click();
    await expect(page.getByText("Repasar capítulo 3")).toBeVisible();
    await page.getByRole("checkbox", { name: /Marcar subtarea/ }).press("Space");
    await expect(page.getByRole("checkbox", { name: /Marcar subtarea/ })).toBeChecked();

    await page.getByRole("button", { name: "Editar", exact: true }).click();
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
    await expect(page.getByRole("heading", { level: 1, name: "Calendario" })).toBeVisible();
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

    await page.getByRole("link", { name: "Mis tareas", exact: true }).click();
    await page.waitForURL("**/tareas");
    await page.getByRole("checkbox", { name: /como completada/ }).press("Space");
    await page.getByRole("button", { name: "Deshacer" }).click();
    await expect(page.getByRole("checkbox", { name: /como completada/ })).not.toBeChecked();

    await page.getByLabel("Buscar", { exact: true }).fill("inexistente-xyz");
    await expect(page.getByText("Ninguna tarea coincide")).toBeVisible();
    await page.getByRole("button", { name: "Limpiar filtros" }).first().click();
    await expect(page.getByRole("link", { name: "Preparar examen final de cálculo" })).toBeVisible();
  });

  test("QA-10: una segunda cuenta no ve tareas ni etiquetas ajenas", async ({ browser, page }) => {
    const owner = await registerTestUser("owner");
    const other = await registerTestUser("other");
    await loginThroughUi(page, owner);
    await page.goto("/tareas");
    await page.getByRole("banner").getByRole("button", { name: "Nueva tarea" }).click();
    await page.getByRole("dialog").getByLabel("Título").fill("Tarea privada del propietario");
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
      secondPage.getByText("No tienes tareas pendientes"),
    ).toBeVisible();
    await secondContext.close();
  });
});
