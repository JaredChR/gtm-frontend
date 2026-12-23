import { expect, test } from "@playwright/test";
import { E2E_BASE_URL, loginThroughUi, registerTestUser } from "./support/users";

const TIME_ZONE = "America/Costa_Rica";

function costaRicaDeadline(dayOffset: number, hours: number, minutes: number, clock: "h12" | "h23") {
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
  const expectedEs = new Intl.DateTimeFormat(`es-CR-u-hc-${clock}`, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: TIME_ZONE,
  })
    .format(new Date(`${datePart}T${pad(hours)}:${pad(minutes)}:00-06:00`))
    .replace(/a\.\s?m\./, "AM");
  return { input, expectedEs };
}

test.describe("Tareas, etiquetas, recordatorios y calendario", () => {
  test("el código HEX y los campos HSV caben en inglés con el cuentagotas", async ({ page }) => {
    await loginThroughUi(page, await registerTestUser("palette"));
    await page.goto("/etiquetas");
    await page.getByRole("button", { name: "English EN" }).click();
    await page.getByRole("button", { name: "New subject" }).click();
    await page.getByTitle("Custom", { exact: true }).click();
    const dialog = page.getByRole("dialog");
    const hex = dialog.getByLabel("Pick the custom color");
    for (const width of [1280, 480, 320]) {
      await page.setViewportSize({ width, height: 850 });
      const label = dialog.getByText("HEX", { exact: true });
      expect(await label.evaluate((el) => el.clientHeight)).toBeLessThanOrEqual(20);
      expect(await hex.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    }
    for (const [name, value] of [["Hue", "240"], ["Saturation", "100"], ["Brightness", "100"]]) {
      await dialog.getByRole("textbox", { name, exact: true }).fill(value);
    }
    await expect(hex).toHaveValue("#0000ff");
  });

  test("el mes cabe al entrar y el doble clic abre una tarea para el día elegido", async ({ page }) => {
    await loginThroughUi(page, await registerTestUser("month"));
    await page.setViewportSize({ width: 1920, height: 951 });
    await page.goto("/calendario");
    const grid = page.getByRole("grid");
    await expect(grid).toBeVisible();
    for (const [width, height] of [[1920, 951], [1366, 768], [1280, 720]]) {
      await page.setViewportSize({ width, height });
      expect(await grid.evaluate((node) => node.getBoundingClientRect().bottom)).toBeLessThanOrEqual(height);
    }
    const cell = grid.getByRole("gridcell").nth(12);
    const key = await cell.getAttribute("data-day");
    await cell.dblclick();
    await expect(page.getByLabel("Fecha de entrega")).toHaveText(key!.split("-").reverse().join("/"));
  });

  test("elige mes, año y hora de 12 h a 320 px", async ({ page }) => {
    await loginThroughUi(page, await registerTestUser("picker"));
    await page.getByText("12 h", { exact: true }).click();
    await page.goto("/tareas");
    await page.getByRole("banner").getByRole("button", { name: "Nueva tarea" }).click();
    await page.setViewportSize({ width: 320, height: 640 });
    await page.getByLabel("Fecha de entrega").click();
    const calendar = page.getByRole("dialog", { name: "Elegir fecha" });
    await calendar.getByRole("button", { name: /^\d+ de \w+ de \d{4}$/ }).click();
    await calendar.getByRole("button", { name: /^\d{4}$/ }).click();
    await calendar.getByRole("button", { name: /^\d{4}$/ }).first().click();
    await calendar.getByRole("button", { name: "febrero", exact: true }).click();
    await calendar.getByRole("button", { name: /, 15 de febrero/ }).click();
    await calendar.getByRole("button", { name: "Aplicar" }).click();
    await expect(page.getByLabel("Fecha de entrega")).toHaveText(/15\/02\//);
    await page.getByLabel("Hora", { exact: true }).click();
    const clock = page.getByRole("dialog", { name: "Elegir hora" });
    await clock.getByText("PM", { exact: true }).click();
    await clock.getByLabel("Horas", { exact: true }).fill("11");
    await clock.getByRole("button", { name: "45 min" }).click();
    expect(await clock.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    await clock.getByRole("button", { name: "Aplicar" }).click();
    await expect(page.getByLabel("Hora", { exact: true })).toHaveText("11:45 PM");
  });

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
    await page.getByText("12 h", { exact: true }).click();

    await page.getByRole("link", { name: "Etiquetas", exact: true }).click();
    await page.waitForURL("**/etiquetas");
    await page.getByRole("button", { name: "Nueva materia" }).click();
    await page.getByLabel("Nombre", { exact: true }).fill("Cálculo");
    await page.getByTitle("Personalizado", { exact: true }).click();
    const hex = page.getByLabel("Elige el color personalizado");
    await hex.fill("#ff0000");
    await page.getByRole("slider", { name: "Brillo" }).press("ArrowLeft");
    await expect(hex).toHaveValue("#fc0000");
    await page.getByRole("button", { name: "Crear materia" }).click();
    await expect(page.getByRole("main").getByText("Cálculo", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Mis tareas", exact: true }).click();
    await page.waitForURL("**/tareas");
    await page.getByRole("banner").getByRole("button", { name: "Nueva tarea" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Título").fill("Preparar examen de cálculo");
    await page.getByLabel("Descripción").fill("Repasar límites y derivadas");
    await dialog.getByText("Alta", { exact: true }).click();

    const deadline = costaRicaDeadline(0, 10, 30, "h12");
    await dialog.getByLabel("Fecha de entrega").click();
    await page.locator('button[aria-current="date"]').click();
    await page.getByRole("button", { name: "Aplicar" }).click();
    await dialog.getByLabel("Hora", { exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(dialog.getByLabel("Hora", { exact: true })).toBeFocused();
    await dialog.getByLabel("Hora", { exact: true }).click();
    await page.getByText("AM", { exact: true }).click();
    await page.getByLabel("Horas", { exact: true }).fill("10");
    await page.getByRole("button", { name: "30 min" }).click();
    await page.getByRole("button", { name: "Aplicar" }).click();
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

    const reminder = costaRicaDeadline(1, 10, 0, "h12");
    await page.getByLabel("Fecha y hora", { exact: true }).click();
    await page.locator('button[aria-current="date"]').press("ArrowRight");
    await page.getByText("AM", { exact: true }).click();
    await page.getByLabel("Horas", { exact: true }).fill("10");
    await page.getByLabel("Minutos", { exact: true }).fill("00");
    await page.getByRole("button", { name: "Aplicar" }).click();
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

  for (const [zone, utc, next, name] of [
    ["America/Costa_Rica", "2031-05-15T23:30:00Z", "Europe/Madrid", "Madrid"],
    ["Europe/Madrid", "2031-05-15T15:30:00Z", "America/Costa_Rica", "Costa Rica"],
  ]) {
    test(`la hora elegida en ${zone} viaja en UTC y sigue la zona del perfil`, async ({ browser }) => {
      // El dispositivo está en otra zona: manda la del perfil.
      const context = await browser.newContext({ baseURL: E2E_BASE_URL, locale: "es-CR", timezoneId: "Asia/Tokyo" });
      const page = await context.newPage();
      await loginThroughUi(page, await registerTestUser("utc", zone));
      await page.goto("/tareas");
      await page.getByRole("banner").getByRole("button", { name: "Nueva tarea" }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByLabel("Título").fill("Entrega con hora");
      await dialog.getByLabel("Fecha de entrega").click();
      const picker = page.getByRole("dialog", { name: "Elegir fecha" });
      await picker.getByRole("button", { name: /^\d+ de \w+ de \d{4}$/ }).click();
      await picker.getByRole("button", { name: /^\d{4}$/ }).click();
      await picker.getByRole("button", { name: "Años siguientes" }).click();
      await picker.getByRole("button", { name: "2031", exact: true }).click();
      await picker.getByRole("button", { name: "mayo", exact: true }).click();
      await picker.getByRole("button", { name: /, 15 de mayo/ }).click();
      await picker.getByRole("button", { name: "Aplicar" }).click();
      await dialog.getByLabel("Hora", { exact: true }).click();
      await page.getByLabel("Horas", { exact: true }).fill("17");
      await page.getByRole("button", { name: "30 min" }).click();
      await page.getByRole("button", { name: "Aplicar" }).click();
      const created = page.waitForResponse((res) => res.request().method() === "POST" && res.url().endsWith("/tareas"));
      await page.getByRole("button", { name: "Crear tarea" }).click();
      const response = await created;
      expect(response.request().postDataJSON().fechaVencimiento).toBe(utc);
      expect((await response.json()).data.fechaVencimiento).toBe(utc);

      await page.getByRole("link", { name: "Entrega con hora" }).click();
      const due = page.locator(`time[datetime="${utc}"]`);
      await expect(due).toHaveText(/^15 .*17:30$/);
      await page.evaluate(() => localStorage.setItem("gtm_clock", "12"));
      await page.reload();
      await expect(due).toHaveText(/^15 .*5:30\sPM$/);

      const taskUrl = page.url();
      await page.goto("/perfil");
      await page.getByLabel("Zona horaria").selectOption(next);
      await page.getByRole("button", { name: "Guardar cambios" }).click();
      await expect(page.getByText(new RegExp(`en ${name}$`)).first()).toBeVisible();
      // Un segundo cambio sin recargar también se guarda.
      await page.getByLabel("Zona horaria").selectOption("UTC");
      await page.getByRole("button", { name: "Guardar cambios" }).click();
      await expect(page.getByText(new RegExp(`en ${name}$`))).toHaveCount(0);
      await page.getByLabel("Zona horaria").selectOption(next);
      await page.getByRole("button", { name: "Guardar cambios" }).click();
      await expect(page.getByText(new RegExp(`en ${name}$`)).first()).toBeVisible();
      await page.getByRole("link", { name: "Hoy", exact: true }).first().click();
      const clock = () =>
        new Intl.DateTimeFormat("en-US", { timeZone: next, hour: "numeric", minute: "2-digit" }).format(new Date());
      await expect
        .poll(async () => (await page.locator("main header time").first().innerText()).replace(/\s/g, " ") === clock().replace(/\s/g, " "))
        .toBe(true);
      await page.goto(taskUrl);
      await expect(due).toHaveText(next === "Europe/Madrid" ? /^16 .*[^\d]1:30\sAM$/ : /^15 .*[^\d]9:30\sAM$/);
      await context.close();
    });
  }

  test("un recordatorio avisa en otra pantalla, suena y se marca leído", async ({ page }) => {
    test.setTimeout(150_000);
    await page.addInitScript(() => {
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        document.documentElement.dataset.chimes = String(Number(document.documentElement.dataset.chimes ?? 0) + 1);
        return start.apply(this, args);
      };
    });
    await loginThroughUi(page, await registerTestUser("aviso"));
    // Dos seguidas: el formulario debe seguir respondiendo tras vaciarse.
    for (const title of ["Leer capítulo", "Entregar ensayo"]) {
      await page.getByLabel("Añadir una tarea para hoy").fill(title);
      await page.getByRole("button", { name: "Añadir", exact: true }).click();
      await expect(page.getByRole("link", { name: title }).first()).toBeVisible();
      await expect(page.getByLabel("Añadir una tarea para hoy")).toHaveValue("");
    }
    await page.getByRole("link", { name: "Entregar ensayo" }).first().click();
    await page.waitForURL("**/tareas/*");
    // Dos minutos de margen como máximo: el selector trabaja por minutos.
    const due = new Date(Date.now() + 75_000);
    const part = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, ...options }).format(due).padStart(2, "0");
    await page.getByLabel("Fecha y hora", { exact: true }).click();
    await page.getByLabel("Horas", { exact: true }).fill(part({ hour: "2-digit" }));
    await page.getByLabel("Minutos", { exact: true }).fill(part({ minute: "2-digit" }));
    await page.getByRole("button", { name: "Aplicar" }).click();
    await page.getByRole("button", { name: "Crear recordatorio" }).click();
    await expect(page.getByText("Pendiente", { exact: true }).last()).toBeVisible();
    await page.getByRole("link", { name: "Calendario", exact: true }).click();

    const alert = page.getByRole("alert").filter({ hasText: "Recordatorio de las" });
    await expect(alert).toContainText("Entregar ensayo", { timeout: 100_000 });
    expect(Date.now() - Math.floor(due.getTime() / 60_000) * 60_000).toBeLessThan(20_000);
    await expect(page.locator("html")).toHaveAttribute("data-chimes", "2");
    await alert.getByRole("button", { name: "Entendido" }).click();
    await expect(alert).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Calendario" })).toBeVisible();
    await expect(alert).toHaveCount(0);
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
