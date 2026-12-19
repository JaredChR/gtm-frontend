import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, request } from "@playwright/test";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backendDir = process.env.E2E_BACKEND_DIR
  ? path.resolve(process.env.E2E_BACKEND_DIR)
  : path.resolve(repoRoot, "..", "gtm-api");

const frontendPort = process.env.EVIDENCE_FRONTEND_PORT ?? "3100";
const apiPort = process.env.EVIDENCE_API_PORT ?? "2829";
const mysqlPort = process.env.EVIDENCE_MYSQL_PORT ?? "3308";
const mailpitPort = process.env.EVIDENCE_MAILPIT_PORT ?? "8026";
const projectName = `gtm-evidence-${process.pid}`;
const appUrl = `http://localhost:${frontendPort}`;
const apiUrl = `http://localhost:${apiPort}/api/v2`;
const presentationDir = path.join(repoRoot, "docs", "presentation");
const screenshotsDir = path.join(presentationDir, "screenshots");
const temporaryDir = mkdtempSync(path.join(tmpdir(), "gtm-evidence-"));
const videoDir = path.join(temporaryDir, "video");
const envFile = path.join(temporaryDir, "evidence.env");
const overrideFile = path.join(repoRoot, "e2e", "docker-compose.e2e.yml");

mkdirSync(screenshotsDir, { recursive: true });
mkdirSync(videoDir, { recursive: true });

const envContent = [
  "DB_NAME=gtm_evidence",
  "DB_USERNAME=gtm_evidence",
  `DB_PASSWORD=${randomBytes(16).toString("hex")}`,
  `DB_ROOT_PASSWORD=${randomBytes(16).toString("hex")}`,
  `JWT_KEY=${randomBytes(48).toString("base64")}`,
  `CORS_ALLOWED_ORIGINS=${appUrl}`,
  "UPLOAD_DIR=/app/uploads",
  "SERVER_PORT=2828",
  "COOKIE_SECURE=false",
  "COOKIE_SAME_SITE=Lax",
  "REFRESH_TOKEN_DAYS=30",
  "MAIL_HOST=mailpit",
  "MAIL_PORT=1025",
  "MAIL_FROM=no-reply@gtm.local",
  `APP_WEB_URL=${appUrl}`,
  "PASSWORD_RESET_EXPIRATION_MINUTES=30",
  "TURNSTILE_ENABLED=false",
  "TURNSTILE_SECRET_KEY=",
  "GOOGLE_CLIENT_ID=",
  "GOOGLE_CLIENT_SECRET=",
  `GOOGLE_REDIRECT_URI=${appUrl}/auth/callback/google`,
  "GITHUB_CLIENT_ID=",
  "GITHUB_CLIENT_SECRET=",
  `GITHUB_REDIRECT_URI=${appUrl}/auth/callback/github`,
  `APP_PORT=${apiPort}`,
  `FRONTEND_PORT=${frontendPort}`,
  `MYSQL_PORT=${mysqlPort}`,
  `MAILPIT_UI_PORT=${mailpitPort}`,
  `NEXT_PUBLIC_API_BASE_URL=${apiUrl}`,
  `NEXT_PUBLIC_APP_URL=${appUrl}`,
  "NEXT_PUBLIC_APP_ENV=development",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA",
  "NEXT_PUBLIC_GOOGLE_CLIENT_ID=",
  "NEXT_PUBLIC_GITHUB_CLIENT_ID=",
  "",
].join("\n");
writeFileSync(envFile, envContent, { encoding: "utf8", mode: 0o600 });

const composeArgs = [
  "compose",
  "-p",
  projectName,
  "--env-file",
  envFile,
  "-f",
  path.join(backendDir, "docker-compose.yml"),
  "-f",
  path.join(backendDir, "docker-compose.demo.yml"),
  "-f",
  overrideFile,
];

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    ...options,
  });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

function costaRicaDeadline(dayOffset, utcHour, utcMinute = 0) {
  const todayInZone = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Costa_Rica",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const [year, month, day] = todayInZone.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + dayOffset, utcHour, utcMinute));
  return date.toISOString();
}

function assertStatus(response, expected, label) {
  if (response.status() !== expected) {
    throw new Error(`${label}: HTTP ${response.status()} (esperado ${expected})`);
  }
}

async function seedSyntheticData() {
  const api = await request.newContext({ baseURL: `http://localhost:${apiPort}` });
  let csrfToken = "";
  async function refreshCsrf() {
    const response = await api.get("/api/v2/auth/csrf");
    assertStatus(response, 200, "CSRF");
    const payload = await response.json();
    csrfToken = payload?.data?.token;
    if (typeof csrfToken !== "string" || !csrfToken) {
      throw new Error("Respuesta CSRF sin token");
    }
  }
  async function call(method, route, options = {}) {
    const send = () =>
      api.fetch(`/api/v2${route}`, {
        method,
        headers: { "X-XSRF-TOKEN": csrfToken },
        ...options,
      });
    let response = await send();
    if (response.status() === 403) {
      await refreshCsrf();
      response = await send();
    }
    return response;
  }

  await refreshCsrf();
  const email = `demo-estudiante-${Date.now()}@example.com`;
  const password = "PasswordDemo1!";
  const displayName = "Estudiante Demo";
  let response = await call("POST", "/auth/registro", {
    data: {
      email,
      password,
      nombreUsuario: displayName,
      zonaHoraria: "America/Costa_Rica",
      turnstileToken: "evidence-turnstile-token",
    },
  });
  assertStatus(response, 201, "Registro sintético");
  response = await call("POST", "/auth/login", { data: { email, password } });
  assertStatus(response, 200, "Login sintético");

  async function createLabel(nombre, colorHex) {
    response = await call("POST", "/etiquetas", { data: { nombre, colorHex } });
    assertStatus(response, 201, `Etiqueta ${nombre}`);
    return (await response.json()).data.id;
  }
  const calculo = await createLabel("Cálculo", "#2563EB");
  const programacion = await createLabel("Programación", "#7C3AED");
  const universidad = await createLabel("Universidad", "#059669");

  async function createTask(data) {
    response = await call("POST", "/tareas", { data });
    assertStatus(response, 201, `Tarea ${data.titulo}`);
    return (await response.json()).data.id;
  }
  const mainTask = await createTask({
    titulo: "Preparar examen final de cálculo",
    descripcion: "Repasar límites, derivadas e integrales con ejercicios prácticos.",
    prioridad: "ALTA",
    fechaVencimiento: costaRicaDeadline(0, 16, 30),
    etiquetasIds: [calculo, universidad],
  });
  const projectTask = await createTask({
    titulo: "Proyecto final de programación",
    descripcion: "Implementar la API REST y documentar los endpoints del proyecto integrador.",
    prioridad: "ALTA",
    fechaVencimiento: costaRicaDeadline(3, 16, 0),
    etiquetasIds: [programacion],
  });
  await createTask({
    titulo: "Entrega de laboratorio de bases de datos",
    descripcion: "Normalizar el esquema y preparar las consultas SQL de la entrega.",
    prioridad: "MEDIA",
    fechaVencimiento: costaRicaDeadline(1, 17, 0),
    etiquetasIds: [programacion],
  });
  await createTask({
    titulo: "Leer capítulo de álgebra lineal",
    descripcion: "Capítulo 5: valores y vectores propios.",
    prioridad: "MEDIA",
    fechaVencimiento: costaRicaDeadline(5, 15, 0),
    etiquetasIds: [calculo],
  });
  await createTask({
    titulo: "Resumen de historia de la ciencia",
    descripcion: "Preparar una línea de tiempo para la exposición oral.",
    prioridad: "BAJA",
    fechaVencimiento: costaRicaDeadline(7, 18, 0),
    etiquetasIds: [universidad],
  });
  const completedTask = await createTask({
    titulo: "Repasar apuntes de física",
    descripcion: "Repasar fórmulas de cinemática antes del repaso general.",
    prioridad: "BAJA",
    fechaVencimiento: costaRicaDeadline(-2, 17, 0),
    etiquetasIds: [],
  });
  response = await call("PATCH", `/tareas/${completedTask}`, {
    data: { estado: "COMPLETADA" },
  });
  assertStatus(response, 200, "Completar tarea sintética");

  for (const [titulo, completada] of [
    ["Repasar capítulo 3: derivadas", true],
    ["Resolver práctica 4 de integrales", false],
    ["Resumir fórmulas clave", false],
  ]) {
    response = await call("POST", `/subtareas/tarea/${mainTask}`, {
      data: { titulo, completada },
    });
    assertStatus(response, 201, `Subtarea ${titulo}`);
  }
  response = await call("POST", `/subtareas/tarea/${projectTask}`, {
    data: { titulo: "Diseñar el contrato OpenAPI", completada: false },
  });
  assertStatus(response, 201, "Subtarea proyecto");

  response = await call("POST", `/recordatorios/tarea/${mainTask}`, {
    data: { programadoPara: costaRicaDeadline(1, 16, 0) },
  });
  assertStatus(response, 201, "Recordatorio sintético");

  response = await call("POST", `/adjuntos/tarea/${mainTask}`, {
    multipart: {
      file: {
        name: "apuntes-derivadas.txt",
        mimeType: "text/plain",
        buffer: Buffer.from(
          "Apuntes sinteticos de calculo: reglas de derivacion, ejemplos y ejercicios de repaso.\n",
          "utf8",
        ),
      },
    },
  });
  assertStatus(response, 201, "Adjunto sintético");
  await api.dispose();
  return { email, password, mainTask };
}

async function captureEvidence(user) {
  const browser = await chromium.launch();
  const screenshots = [];
  let context;
  let page;
  let videoTempPath;
  try {
    context = await browser.newContext({
      baseURL: appUrl,
      locale: "es-CR",
      timezoneId: "America/Costa_Rica",
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } },
    });
    page = await context.newPage();
    page.on("requestfailed", (failedRequest) => {
      console.error(
        "Petición fallida:",
        failedRequest.url(),
        failedRequest.failure()?.errorText ?? "desconocido",
      );
    });
    async function shot(name, options = {}) {
      const target = path.join(screenshotsDir, name);
      await page.screenshot({ path: target, ...options });
      screenshots.push(name);
      console.log(`Captura: ${name}`);
    }

    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(3000);
    await shot("01-landing.png");

    await page.goto("/auth/login");
    await page.getByLabel("Correo electrónico").fill(user.email);
    await page.getByLabel("Contraseña", { exact: true }).fill(user.password);
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: "Entrar" }).click();
    try {
      await page.waitForURL("**/dashboard", { timeout: 20000 });
    } catch (error) {
      console.error("URL tras login:", page.url());
      console.error((await page.locator("body").innerText()).slice(0, 600));
      throw error;
    }
    await page.getByRole("heading", { name: "Resumen de hoy" }).waitFor();
    await page.waitForTimeout(3000);
    await shot("02-dashboard-claro.png");

    await page.getByRole("button", { name: "Cambiar a modo oscuro" }).click();
    await page.waitForTimeout(2500);
    await shot("03-dashboard-oscuro.png");
    await page.getByRole("button", { name: "Cambiar a modo claro" }).click();
    await page.waitForTimeout(1200);

    await page.getByRole("link", { name: "Tareas", exact: true }).click();
    await page.waitForURL("**/tareas");
    await page.getByRole("heading", { name: "Tus tareas y pendientes" }).waitFor();
    await page.waitForTimeout(3000);
    await shot("04-tareas.png");

    await page.getByRole("link", { name: "Preparar examen final de cálculo" }).first().click();
    await page.waitForURL(/\/tareas\/\d+$/);
    await page.getByRole("heading", { name: "Preparar examen final de cálculo" }).waitFor();
    await page.waitForTimeout(3000);
    await shot("05-detalle-tarea.png", { fullPage: true });

    await page.getByRole("link", { name: "Calendario", exact: true }).click();
    await page.waitForURL("**/calendario");
    await page.getByRole("heading", { name: "Agenda de vencimientos" }).waitFor();
    await page.getByRole("button", { name: "Semana", exact: true }).click();
    await page.waitForTimeout(3000);
    await shot("06-calendario-semana.png");

    await page.getByRole("link", { name: "Etiquetas", exact: true }).click();
    await page.waitForURL("**/etiquetas");
    await page.waitForTimeout(2500);
    await shot("07-etiquetas.png");

    const storage = await context.storageState();
    const mobileContext = await browser.newContext({
      baseURL: appUrl,
      locale: "es-CR",
      timezoneId: "America/Costa_Rica",
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      storageState: storage,
    });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto("/dashboard");
    await mobilePage.getByRole("heading", { name: "Resumen de hoy" }).waitFor();
    await mobilePage.waitForTimeout(1500);
    await mobilePage.screenshot({
      path: path.join(screenshotsDir, "08-movil-dashboard.png"),
    });
    screenshots.push("08-movil-dashboard.png");
    console.log("Captura: 08-movil-dashboard.png");
    await mobilePage.goto("/tareas");
    await mobilePage.getByRole("heading", { name: "Tus tareas y pendientes" }).waitFor();
    await mobilePage.waitForTimeout(1000);
    await mobilePage.screenshot({
      path: path.join(screenshotsDir, "09-movil-tareas.png"),
    });
    screenshots.push("09-movil-tareas.png");
    console.log("Captura: 09-movil-tareas.png");
    await mobileContext.close();

    await page.waitForTimeout(1500);
    const video = page.video();
    await context.close();
    context = undefined;
    if (video) {
      videoTempPath = await video.path();
      copyFileSync(videoTempPath, path.join(presentationDir, "demo.webm"));
      console.log("Video: demo.webm");
    }
  } finally {
    if (context) await context.close();
    await browser.close();
  }
  return screenshots;
}

let exitCode = 1;
try {
  const up = run("docker", [...composeArgs, "up", "--build", "-d", "--wait"], {
    cwd: backendDir,
  });
  if (up !== 0) {
    throw new Error(`docker compose up falló con código ${up}`);
  }
  const user = await seedSyntheticData();
  await captureEvidence(user);
  exitCode = 0;
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  exitCode = 1;
} finally {
  run("docker", [...composeArgs, "down", "-v", "--remove-orphans"], {
    cwd: backendDir,
  });
  rmSync(temporaryDir, { recursive: true, force: true });
}

process.exit(exitCode);
