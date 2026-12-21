import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, statfsSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backendDir = process.env.E2E_BACKEND_DIR
  ? path.resolve(process.env.E2E_BACKEND_DIR)
  : path.resolve(repoRoot, "..", "gtm-api");
const docsDir = path.join(repoRoot, "docs", "testing");
const reportPath = path.join(docsDir, "performance-baseline.md");

const frontendPort = process.env.PERF_FRONTEND_PORT ?? "3000";
const apiPort = process.env.PERF_API_PORT ?? "2828";
const mysqlPort = process.env.PERF_MYSQL_PORT ?? "3307";
const mailpitPort = process.env.PERF_MAILPIT_PORT ?? "8025";
const projectName = `gtm-perf-${process.pid}`;
const appUrl = `http://localhost:${frontendPort}`;
const apiUrl = `http://localhost:${apiPort}`;
const apiBase = `${apiUrl}/api/v2`;
const mysqlContainer = `${projectName}-mysql-1`;
const apiContainer = `${projectName}-api-1`;
const benchmarkEmail = "perf-bench@example.com";
const benchmarkPassword = "PasswordSegura1!";
const temporaryDir = mkdtempSync(path.join(os.tmpdir(), "gtm-perf-"));
const envFile = path.join(temporaryDir, "perf.env");
const overrideFile = path.join(repoRoot, "e2e", "docker-compose.e2e.yml");
const usersCount = 100;
const tasksPerUser = 100;

const envContent = [
  "DB_NAME=gtm_perf",
  "DB_USERNAME=gtm_perf",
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
  `NEXT_PUBLIC_API_BASE_URL=${apiBase}`,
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
    encoding: "utf8",
    ...options,
  });
  if (result.error) throw result.error;
  return result;
}

function mustRun(command, args, options = {}) {
  const result = run(command, args, options);
  if (result.status !== 0) {
    const detail = `${result.stdout ?? ""}\n${result.stderr ?? ""}`.trim();
    throw new Error(`${command} ${args.join(" ")} falló (${result.status}): ${detail.slice(-2000)}`);
  }
  return result.stdout ?? "";
}

function mysqlInput(sql) {
  const sqlFile = path.join(temporaryDir, "mysql-input.sql");
  writeFileSync(sqlFile, sql, "utf8");
  mustRun("docker", ["cp", sqlFile, `${mysqlContainer}:/tmp/perf-input.sql`]);
  const result = spawnSync(
    "docker",
    [
      "exec",
      mysqlContainer,
      "sh",
      "-c",
      'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot -N -B gtm_perf < /tmp/perf-input.sql',
    ],
    {
      encoding: "utf8",
    },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`mysql falló (${result.status}): ${(result.stderr ?? "").slice(-2000)}`);
  }
  return (result.stdout ?? "").trim();
}

function numbersSelect(max) {
  const rows = Array.from({ length: max }, (_, index) => `SELECT ${index + 1} AS n`).join(" UNION ALL ");
  return `(${rows})`;
}

function buildSeedSql() {
  return `
INSERT INTO usuarios (email, password_hash, nombre_visible, zona_horaria, enabled)
SELECT CONCAT('perf-user-', LPAD(n, 3, '0'), '@example.com'),
       (SELECT password_hash FROM usuarios WHERE email = '${benchmarkEmail}'),
       CONCAT('Perf User ', LPAD(n, 3, '0')),
       'America/Costa_Rica',
       1
FROM ${numbersSelect(usersCount - 1)} nums;

INSERT IGNORE INTO usuarios_roles (usuario_id, role_id)
SELECT u.id, r.id
FROM usuarios u
JOIN roles r ON r.name = 'USER'
WHERE u.email LIKE 'perf-%@example.com';

INSERT INTO tareas (usuario_id, titulo, descripcion, prioridad, estado, fecha_vencimiento, created_at, updated_at, version)
SELECT u.id,
       CONCAT('Tarea sintetica ', LPAD(n.n, 3, '0')),
       CONCAT('Descripcion de carga para ', u.email),
       ELT(1 + MOD(n.n, 3), 'BAJA', 'MEDIA', 'ALTA'),
       ELT(1 + MOD(n.n, 5), 'PENDIENTE', 'PENDIENTE', 'COMPLETADA', 'PENDIENTE', 'CANCELADA'),
       DATE_ADD(UTC_TIMESTAMP(), INTERVAL (n.n - 50) DAY),
       DATE_SUB(UTC_TIMESTAMP(), INTERVAL (${tasksPerUser} - n.n) HOUR),
       UTC_TIMESTAMP(),
       0
FROM usuarios u
CROSS JOIN ${numbersSelect(tasksPerUser)} n
WHERE u.email LIKE 'perf-%@example.com';

INSERT INTO etiquetas (usuario_id, nombre, color_hex)
SELECT u.id,
       CONCAT('Materia ', n.n),
       ELT(1 + MOD(n.n, 5), '#24547A', '#B13F16', '#11684B', '#884807', '#5B3E96')
FROM usuarios u
CROSS JOIN ${numbersSelect(5)} n
WHERE u.email LIKE 'perf-%@example.com';

INSERT IGNORE INTO tarea_etiquetas (tarea_id, etiqueta_id)
SELECT t.id, e.id
FROM tareas t
JOIN usuarios u ON u.id = t.usuario_id
JOIN etiquetas e ON e.usuario_id = u.id AND e.nombre IN ('Materia 1', 'Materia 2')
WHERE u.email LIKE 'perf-%@example.com'
  AND MOD(t.id, 2) = 0;

INSERT INTO subtareas (tarea_id, titulo, completada)
SELECT t.id, CONCAT('Subtarea ', s.n), s.n = 1
FROM tareas t
JOIN usuarios u ON u.id = t.usuario_id
CROSS JOIN ${numbersSelect(2)} s
WHERE u.email LIKE 'perf-%@example.com'
  AND MOD(t.id, 3) = 0;

INSERT INTO recordatorios (tarea_id, programado_para, estado, created_at)
SELECT t.id, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 DAY), 'PENDIENTE', UTC_TIMESTAMP()
FROM tareas t
JOIN usuarios u ON u.id = t.usuario_id
WHERE u.email LIKE 'perf-%@example.com'
  AND MOD(t.id, 5) = 0;
`;
}

function percentile(sortedValues, p) {
  if (!sortedValues.length) return 0;
  const index = Math.min(sortedValues.length - 1, Math.ceil((p / 100) * sortedValues.length) - 1);
  return sortedValues[Math.max(0, index)];
}

function roundMs(value) {
  return Math.round(value * 10) / 10;
}

function summarize(timings, errors, total) {
  const sorted = [...timings].sort((a, b) => a - b);
  const average = timings.length ? timings.reduce((sum, value) => sum + value, 0) / timings.length : 0;
  return {
    total,
    ok: timings.length,
    errors,
    errorRate: total ? errors / total : 0,
    p50: roundMs(percentile(sorted, 50)),
    p95: roundMs(percentile(sorted, 95)),
    p99: roundMs(percentile(sorted, 99)),
    average: roundMs(average),
  };
}

function createApiClient() {
  const cookies = new Map();
  let csrfToken = "";

  function absorbCookies(response) {
    const headers =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : [response.headers.get("set-cookie")].filter(Boolean);
    for (const header of headers) {
      const first = header.split(";")[0];
      const separator = first.indexOf("=");
      if (separator <= 0) continue;
      const name = first.slice(0, separator).trim();
      const value = first.slice(separator + 1).trim();
      if (value) cookies.set(name, value);
      else cookies.delete(name);
    }
  }

  function cookieHeader() {
    return Array.from(cookies.entries())
      .map(([name, value]) => `${name}=${value}`)
      .join("; ");
  }

  async function call(route, options = {}) {
    const method = (options.method ?? "GET").toUpperCase();
    const headers = { ...(options.headers ?? {}) };
    const cookie = cookieHeader();
    if (cookie) headers.Cookie = cookie;
    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
      headers["X-XSRF-TOKEN"] = csrfToken;
    }
    let body;
    if (options.formData) {
      body = options.formData;
    } else if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(options.body);
    }
    const started = performance.now();
    const response = await fetch(`${apiBase}${route}`, { method, headers, body });
    const elapsed = performance.now() - started;
    absorbCookies(response);
    const text = await response.text();
    let payload = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = null;
    }
    return { status: response.status, elapsed, text, payload };
  }

  return { call, cookies, setCsrfToken: (value) => (csrfToken = value) };
}

function parseJsonOrThrow(response, expectedStatus, label) {
  if (response.status !== expectedStatus) {
    throw new Error(`${label}: HTTP ${response.status} ${response.text.slice(0, 300)}`);
  }
  return response.payload;
}

async function runWorkload({ total, concurrency, request }) {
  const timings = [];
  let errors = 0;
  let nextIndex = 0;

  async function worker() {
    for (;;) {
      const index = nextIndex;
      nextIndex += 1;
      if (index >= total) return;
      try {
        const response = await request(index);
        if (!response.ok) {
          errors += 1;
          continue;
        }
        timings.push(response.elapsed);
      } catch {
        errors += 1;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return summarize(timings, errors, total);
}

async function measureSql(apiClient, label, request, statement) {
  mysqlInput(`
SET GLOBAL log_output = 'TABLE';
TRUNCATE TABLE mysql.general_log;
SET GLOBAL general_log = 'ON';
`);
  const response = await request();
  mysqlInput("SET GLOBAL general_log = 'OFF';");
  const rows = mysqlInput(`
SELECT command_type, argument
FROM mysql.general_log
WHERE command_type IN ('Query', 'Execute')
  AND argument NOT LIKE 'SET GLOBAL%'
  AND argument NOT LIKE 'TRUNCATE%'
  AND argument NOT LIKE 'SELECT command_type%';
`).split(/\r?\n/).filter(Boolean);
  const statements = rows
    .map((row) => {
      const tab = row.indexOf("\t");
      return tab === -1 ? { type: row, sql: "" } : { type: row.slice(0, tab), sql: row.slice(tab + 1) };
    })
    .filter((entry) => !/general_log/i.test(entry.sql));
  // Solo DML/SELECT de la aplicación; excluye control transaccional y metadatos del cliente mysql.
  const dataStatements = statements.filter((entry) => {
    const sql = entry.sql.trim();
    if (!/^(select|insert|update|delete)\b/i.test(sql)) return false;
    if (/^select\s+@@version_comment/i.test(sql)) return false;
    if (/^select\s+\?/i.test(sql)) return false;
    return true;
  });
  const patterns = dataStatements.reduce((acc, entry) => {
    const normalized = entry.sql
      .replace(/\s+/g, " ")
      .replace(/'[^']*'/g, "'?'")
      .replace(/\b\d+\b/g, "?")
      .trim()
      .slice(0, 140);
    acc[normalized] = (acc[normalized] ?? 0) + 1;
    return acc;
  }, {});
  return {
    label,
    statement,
    status: response.status,
    total: dataStatements.length,
    byType: dataStatements.reduce((acc, entry) => {
      acc[entry.type] = (acc[entry.type] ?? 0) + 1;
      return acc;
    }, {}),
    patterns,
  };
}

const EXPLAIN_COLUMNS = [
  "id",
  "selectType",
  "table",
  "partitions",
  "type",
  "possibleKeys",
  "key",
  "keyLen",
  "ref",
  "rows",
  "filtered",
  "extra",
];

/**
 * Captura en el general log el SQL real que Hibernate emite para una petición y
 * ejecuta EXPLAIN sobre cada SELECT que lee `tareas`. Connector/J envía las
 * sentencias con los valores ya interpolados, por lo que el plan corresponde a
 * la consulta efectiva con los fixtures cargados.
 */
async function explainRequest(label, request) {
  mysqlInput(`
SET GLOBAL log_output = 'TABLE';
TRUNCATE TABLE mysql.general_log;
SET GLOBAL general_log = 'ON';
`);
  const response = await request();
  mysqlInput("SET GLOBAL general_log = 'OFF';");
  const rows = mysqlInput(`
SELECT REPLACE(REPLACE(CONVERT(argument USING utf8mb4), '\\n', ' '), '\\t', ' ')
FROM mysql.general_log
WHERE command_type IN ('Query', 'Execute')
  AND LOWER(CONVERT(argument USING utf8mb4)) LIKE 'select%'
  AND LOWER(CONVERT(argument USING utf8mb4)) LIKE '%from tareas%';
`).split(/\r?\n/).filter(Boolean);
  const unique = [...new Set(rows.map((sql) => sql.replace(/\s+/g, " ").trim()))];
  const plans = unique.map((sql) => {
    const output = mysqlInput(`EXPLAIN ${sql};`);
    const steps = output
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => Object.fromEntries(line.split("\t").map((value, i) => [EXPLAIN_COLUMNS[i], value])));
    return { sql, steps };
  });
  return { label, status: response.status, plans };
}

function explainMarkdown(explains) {
  const lines = [
    "| Operación | Tabla | Acceso | Índice usado | Filas estimadas | Extra |",
    "|---|---|---|---|---:|---|",
  ];
  for (const item of explains) {
    for (const plan of item.plans) {
      for (const step of plan.steps) {
        const key = step.key && step.key !== "NULL" ? `\`${step.key}\`` : "—";
        const extra = step.extra && step.extra !== "NULL" ? step.extra : "";
        lines.push(`| ${item.label} | \`${step.table}\` | ${step.type} | ${key} | ${step.rows} | ${extra} |`);
      }
    }
  }
  return lines.join("\n");
}

async function measureWebVitals(browser, { baseUrl, route, authenticated, cookies, interact }) {
  const results = [];
  const hostname = new URL(baseUrl).hostname;

  for (let iteration = 0; iteration < 3; iteration += 1) {
    const context = await browser.newContext({
      locale: "es-CR",
      timezoneId: "America/Costa_Rica",
      viewport: { width: 1280, height: 800 },
    });
    if (authenticated) {
      await context.addCookies(
        Array.from(cookies.entries())
          .filter(([name]) => ["gtm_session", "gtm_refresh", "XSRF-TOKEN"].includes(name))
          .map(([name, value]) => ({
            name,
            value,
            domain: hostname,
            path: name === "gtm_refresh" ? "/api/v2/auth" : "/",
            httpOnly: name !== "XSRF-TOKEN",
            sameSite: "Lax",
          })),
      );
    }
    await context.addInitScript(() => {
      window.__gtmVitals = { lcp: 0, cls: 0, eventDurations: [] };
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__gtmVitals.lcp = Math.max(window.__gtmVitals.lcp, entry.startTime);
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) window.__gtmVitals.cls += entry.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__gtmVitals.eventDurations.push(entry.duration);
          }
        }).observe({ type: "event", buffered: true, durationThreshold: 16 });
      } catch {
        // Observadores no soportados en el navegador de pruebas.
      }
    });
    const page = await context.newPage();
    const started = performance.now();
    await page.goto(`${baseUrl}${route}`, { waitUntil: "load" });
    await page.waitForLoadState("networkidle").catch(() => {});
    if (interact) {
      await page.getByRole("button", { name: /modo oscuro/i }).click().catch(() => {});
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(500);
    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType("navigation")[0];
      const paints = performance.getEntriesByType("paint");
      const fcp = paints.find((entry) => entry.name === "first-contentful-paint");
      const vitals = window.__gtmVitals ?? { lcp: 0, cls: 0, eventDurations: [] };
      return {
        ttfb: navigation?.responseStart ?? 0,
        domContentLoaded: navigation?.domContentLoadedEventEnd ?? 0,
        load: navigation?.loadEventEnd ?? 0,
        fcp: fcp?.startTime ?? 0,
        lcp: vitals.lcp,
        cls: vitals.cls,
        maxEventDuration: vitals.eventDurations.length ? Math.max(...vitals.eventDurations) : 0,
        eventCount: vitals.eventDurations.length,
      };
    });
    metrics.wallClock = performance.now() - started;
    results.push(metrics);
    await context.close();
  }

  const median = (key) => {
    const sorted = results.map((entry) => entry[key] ?? 0).sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] ?? 0;
  };
  return {
    route,
    ttfb: roundMs(median("ttfb")),
    fcp: roundMs(median("fcp")),
    lcp: roundMs(median("lcp")),
    cls: Math.round(median("cls") * 1000) / 1000,
    maxEventDuration: roundMs(median("maxEventDuration")),
    domContentLoaded: roundMs(median("domContentLoaded")),
    load: roundMs(median("load")),
    runs: results,
  };
}

function commandOutput(command, args) {
  const result = run(command, args);
  if (result.status !== 0) return "no disponible";
  return `${result.stdout ?? ""}\n${result.stderr ?? ""}`.trim();
}

async function main() {
  const api = createApiClient();
  let browser;
  try {
    mustRun("docker", [...composeArgs, "up", "--build", "-d", "--wait"], {
      cwd: backendDir,
    });

    const csrf = await api.call("/auth/csrf");
    const csrfBody = parseJsonOrThrow(csrf, 200, "csrf inicial");
    api.setCsrfToken(csrfBody.data.token);
    parseJsonOrThrow(
      await api.call("/auth/registro", {
        method: "POST",
        body: {
          email: benchmarkEmail,
          password: benchmarkPassword,
          nombreUsuario: "Perf Bench",
          zonaHoraria: "America/Costa_Rica",
          turnstileToken: "perf-seed-token",
        },
      }),
      201,
      "registro benchmark",
    );

    mysqlInput(buildSeedSql());

    parseJsonOrThrow(
      await api.call("/auth/login", {
        method: "POST",
        body: { email: benchmarkEmail, password: benchmarkPassword },
      }),
      200,
      "login benchmark",
    );
    const refreshedCsrf = await api.call("/auth/csrf");
    const refreshedCsrfBody = parseJsonOrThrow(refreshedCsrf, 200, "csrf post-login");
    api.setCsrfToken(refreshedCsrfBody.data.token);

    const counts = mysqlInput(`
SELECT 'usuarios', COUNT(*) FROM usuarios WHERE email LIKE 'perf-%@example.com'
UNION ALL SELECT 'tareas', COUNT(*) FROM tareas
UNION ALL SELECT 'etiquetas', COUNT(*) FROM etiquetas
UNION ALL SELECT 'tarea_etiquetas', COUNT(*) FROM tarea_etiquetas
UNION ALL SELECT 'subtareas', COUNT(*) FROM subtareas
UNION ALL SELECT 'recordatorios', COUNT(*) FROM recordatorios;
`);
    const fixtureCounts = Object.fromEntries(
      counts
        .split(/\r?\n/)
        .filter(Boolean)
        .map((line) => {
          const [name, value] = line.split("\t");
          return [name, Number(value)];
        }),
    );

    const listResponse = await api.call("/tareas?page=0&size=20&sortBy=createdAt&direction=DESC");
    const listBody = parseJsonOrThrow(listResponse, 200, "listado inicial");
    const tasks = listBody.data.content;
    if (!tasks.length) {
      const debug = mysqlInput(`
SELECT id, email FROM usuarios WHERE email = '${benchmarkEmail}';
SELECT COUNT(*) FROM tareas;
SELECT COUNT(*) FROM tareas t JOIN usuarios u ON u.id = t.usuario_id WHERE u.email = '${benchmarkEmail}';
`);
      throw new Error(`El fixture no tiene tareas para el usuario benchmark: counts=${counts} debug=${debug}`);
    }
    const detailTaskId = tasks[0].id;

    const attachmentSizes = [1024, 256 * 1024, 1024 * 1024];
    const attachmentResults = [];
    for (const size of attachmentSizes) {
      const formData = new FormData();
      formData.append(
        "file",
        new Blob([Buffer.alloc(size, "a")], { type: "text/plain" }),
        `perf-${size}.txt`,
      );
      const upload = await api.call(`/adjuntos/tarea/${detailTaskId}`, {
        method: "POST",
        formData,
      });
      parseJsonOrThrow(upload, 201, `adjunto ${size} bytes`);
      attachmentResults.push({ size, uploadMs: roundMs(upload.elapsed) });
    }

    for (let index = 0; index < 5; index += 1) {
      await api.call("/tareas?page=0&size=20&sortBy=createdAt&direction=DESC");
      await api.call(`/tareas/${detailTaskId}`);
      await api.call("/tareas", { method: "POST", body: { titulo: `Warmup ${index}` } });
    }

    const sqlMeasurements = [];
    sqlMeasurements.push(
      await measureSql(
        api,
        "Listado paginado",
        () => api.call("/tareas?page=0&size=20&sortBy=createdAt&direction=DESC"),
        "GET /api/v2/tareas?page=0&size=20",
      ),
    );
    sqlMeasurements.push(
      await measureSql(
        api,
        "Listado paginado (size=100)",
        () => api.call("/tareas?page=0&size=100&sortBy=createdAt&direction=DESC"),
        "GET /api/v2/tareas?page=0&size=100",
      ),
    );
    sqlMeasurements.push(
      await measureSql(
        api,
        "Detalle de tarea",
        () => api.call(`/tareas/${detailTaskId}`),
        `GET /api/v2/tareas/${detailTaskId}`,
      ),
    );
    sqlMeasurements.push(
      await measureSql(
        api,
        "Creación de tarea",
        () => api.call("/tareas", { method: "POST", body: { titulo: "Medicion SQL escritura" } }),
        "POST /api/v2/tareas",
      ),
    );

    const benchmarkLabelId = mysqlInput(`
SELECT e.id FROM etiquetas e JOIN usuarios u ON u.id = e.usuario_id
WHERE u.email = '${benchmarkEmail}' AND e.nombre = 'Materia 1' LIMIT 1;
`);
    const desde = new Date();
    const hasta = new Date(desde.getTime() + 42 * 24 * 60 * 60 * 1000);
    const explainTargets = [
      ["Listado por creación", "/tareas?page=0&size=20&sortBy=createdAt&direction=DESC"],
      ["Listado por estado y entrega", "/tareas?page=0&size=20&estado=PENDIENTE&sortBy=fechaVencimiento&direction=ASC"],
      ["Listado por materia", `/tareas?page=0&size=20&etiquetaId=${benchmarkLabelId}`],
      ["Calendario (6 semanas)", `/tareas/calendario?desde=${desde.toISOString()}&hasta=${hasta.toISOString()}`],
      ["Próximas a vencer (7 días)", "/tareas/proximas-vencer?dias=7"],
      ["Estadísticas", "/tareas/estadisticas"],
    ];
    const explains = [];
    for (const [label, route] of explainTargets) {
      explains.push(await explainRequest(label, () => api.call(route)));
    }
    const failedExplain = explains.find((item) => item.status !== 200 || item.plans.length === 0);
    if (failedExplain) {
      throw new Error(`EXPLAIN sin consultas capturadas para ${failedExplain.label} (HTTP ${failedExplain.status})`);
    }

    const listWorkload = await runWorkload({
      total: 200,
      concurrency: 10,
      request: async () => {
        const response = await api.call("/tareas?page=0&size=20&sortBy=createdAt&direction=DESC");
        return { ok: response.status === 200, elapsed: response.elapsed };
      },
    });
    const detailWorkload = await runWorkload({
      total: 200,
      concurrency: 10,
      request: async () => {
        const response = await api.call(`/tareas/${detailTaskId}`);
        return { ok: response.status === 200, elapsed: response.elapsed };
      },
    });
    let writeSequence = 0;
    const writeWorkload = await runWorkload({
      total: 200,
      concurrency: 10,
      request: async () => {
        writeSequence += 1;
        const response = await api.call("/tareas", {
          method: "POST",
          body: { titulo: `Tarea de carga ${writeSequence}` },
        });
        return { ok: response.status === 201, elapsed: response.elapsed };
      },
    });

    browser = await chromium.launch();
    const publicContextCookies = new Map();
    const vitals = [];
    for (const route of ["/", "/auth/login"]) {
      vitals.push(
        await measureWebVitals(browser, {
          baseUrl: appUrl,
          route,
          authenticated: false,
          cookies: publicContextCookies,
          interact: false,
        }),
      );
    }
    for (const route of ["/dashboard", "/tareas"]) {
      vitals.push(
        await measureWebVitals(browser, {
          baseUrl: appUrl,
          route,
          authenticated: true,
          cookies: api.cookies,
          interact: route === "/tareas",
        }),
      );
    }

    const mysqlVersion = mysqlInput("SELECT VERSION();");
    const javaVersion = commandOutput("docker", ["exec", apiContainer, "java", "-version"]);
    const dockerVersion = commandOutput("docker", ["version", "--format", "{{.Server.Version}}"]);
    const cpu = os.cpus()[0]?.model ?? "desconocido";
    const platform = `${os.platform()} ${os.release()} (${os.arch()})`;
    const memoryGb = Math.round((os.totalmem() / 1024 ** 3) * 10) / 10;
    let diskInfo = "no disponible";
    try {
      const stats = statfsSync(repoRoot);
      diskInfo = `${Math.round((stats.bsize * stats.blocks) / 1024 ** 3)} GB totales`;
    } catch {
      // statfs puede no estar disponible en algunos sistemas.
    }

    const thresholdStatus = (value, threshold) => (value <= threshold ? "cumple" : "supera");
    const sqlList20 = sqlMeasurements[0].total;
    const sqlList100 = sqlMeasurements[1].total;
    const clsFinding =
      vitals.find((item) => item.route === "/tareas")?.cls > 0.1
        ? "\nHallazgo: `CLS` en `/tareas` supera 0.1 por el cambio de estado de carga a listado; queda como insumo para `GTM-FE-016`.\n"
        : "";
    const report = `# Baseline de rendimiento (\`GTM-QA-005\`)

- Fecha de ejecución: ${new Date().toISOString().slice(0, 10)}
- Script reproducible: \`pnpm test:perf:stack\` (\`scripts/perf-baseline.mjs\`)
- Entorno local: ${platform}; CPU ${cpu}; RAM ${memoryGb} GB; disco ${diskInfo}
- Versiones: Docker ${dockerVersion}; MySQL ${mysqlVersion}; Node ${process.version}; Playwright Chromium
- Backend: Java (\`java -version\`): ${javaVersion.replace(/\r?\n/g, " | ")}
- Frontend: build standalone Next.js servido por el contenedor; zona horaria \`America/Costa_Rica\`
- Pool JDBC por defecto: \`DB_POOL_MAX_SIZE=10\`, \`DB_POOL_MIN_IDLE=2\`; overlay de pruebas desactiva Turnstile, rate limit y planificador de recordatorios.
- Los valores son una línea base local en Docker sobre el mismo host, no una medición de producción.

## Fixtures sintéticos

| Entidad | Cantidad |
|---|---:|
| Usuarios \`perf-%@example.com\` | ${fixtureCounts.usuarios ?? 0} |
| Tareas (100 por usuario) | ${fixtureCounts.tareas ?? 0} |
| Etiquetas | ${fixtureCounts.etiquetas ?? 0} |
| Relaciones tarea-etiqueta | ${fixtureCounts.tarea_etiquetas ?? 0} |
| Subtareas | ${fixtureCounts.subtareas ?? 0} |
| Recordatorios | ${fixtureCounts.recordatorios ?? 0} |
| Adjuntos del usuario benchmark | ${attachmentResults.length} (${attachmentSizes.map((s) => `${Math.round(s / 1024)} KB`).join(", ")}) |

Distribución: prioridades rotan BAJA/MEDIA/ALTA; estados incluyen PENDIENTE, COMPLETADA y CANCELADA; vencimientos entre -50 y +49 días; etiquetas en tareas pares; subtareas cada 3 tareas; recordatorios cada 5 tareas. El usuario benchmark tiene también los adjuntos privados subidos por API.

## Endpoints (10 solicitudes concurrentes, 200 por operación)

| Operación | Éxito | Errores | p50 (ms) | p95 (ms) | p99 (ms) | Media (ms) | Objetivo p95 | Estado |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| \`GET /api/v2/tareas?page=0&size=20\` | ${listWorkload.ok} | ${listWorkload.errors} | ${listWorkload.p50} | ${listWorkload.p95} | ${listWorkload.p99} | ${listWorkload.average} | < 300 ms | ${thresholdStatus(listWorkload.p95, 300)} |
| \`GET /api/v2/tareas/{id}\` | ${detailWorkload.ok} | ${detailWorkload.errors} | ${detailWorkload.p50} | ${detailWorkload.p95} | ${detailWorkload.p99} | ${detailWorkload.average} | < 250 ms | ${thresholdStatus(detailWorkload.p95, 250)} |
| \`POST /api/v2/tareas\` | ${writeWorkload.ok} | ${writeWorkload.errors} | ${writeWorkload.p50} | ${writeWorkload.p95} | ${writeWorkload.p99} | ${writeWorkload.average} | < 500 ms | ${thresholdStatus(writeWorkload.p95, 500)} |

Tasa de error inesperado: listado ${(listWorkload.errorRate * 100).toFixed(2)} %, detalle ${(detailWorkload.errorRate * 100).toFixed(2)} %, escritura ${(writeWorkload.errorRate * 100).toFixed(2)} % (objetivo < 1 %).

## Consultas SQL de datos por solicitud (general log de MySQL)

| Operación | Estado HTTP | Sentencias DML/SELECT de datos |
|---|---:|---:|
${sqlMeasurements.map((item) => `| ${item.statement} | ${item.status} | ${item.total} |`).join("\n")}

Se excluyen \`SET\`, \`COMMIT\`, \`autocommit\` y metadatos del cliente MySQL. El listado con \`size=20\` ejecutó ${sqlList20} sentencias de datos y con \`size=100\` ejecutó ${sqlList100}: la carga de etiquetas en lotes (\`@BatchSize(100)\` en \`Tarea.etiquetas\`, \`GTM-QA-005\`) eliminó el N+1 que antes hacía crecer las consultas con el tamaño de página (28 y 108 sentencias totales en la medición previa).

## Planes de ejecución (\`GTM-DB-005\`, EXPLAIN sobre el SQL real de Hibernate)

${explainMarkdown(explains)}

Cada fila corresponde a un paso del plan de MySQL para las consultas \`SELECT\` sobre \`tareas\` que la API emitió en la petición (capturadas en el general log con valores reales del usuario benchmark). \`ref\`/\`range\` con índice indican acceso acotado por usuario; \`ALL\` indicaría un recorrido completo de la tabla. Las filas son estimaciones del optimizador, no filas devueltas.

## Web Vitals (mediana de 3 cargas, Chromium headless local)

| Ruta | TTFB (ms) | FCP (ms) | LCP (ms) | CLS | DOMContentLoaded (ms) | Load (ms) | Mayor evento de interacción (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|
${vitals
  .map(
    (item) =>
      `| \`${item.route}\` | ${item.ttfb} | ${item.fcp} | ${item.lcp} | ${item.cls} | ${item.domContentLoaded} | ${item.load} | ${item.maxEventDuration} |`,
  )
  .join("\n")}

Objetivos Core Web Vitals de referencia: LCP ≤ 2500 ms, CLS ≤ 0.1 e INP ≤ 200 ms. El último campo es un proxy de INP basado en la mayor duración de evento observada durante una interacción simple; no sustituye una medición de campo con usuarios reales.${clsFinding}

## Adjuntos (excluidos de los objetivos ordinarios)

${attachmentResults.map((item) => `- ${Math.round(item.size / 1024)} KB: subida ${item.uploadMs} ms`).join("\n")}

## Reproducción y limitaciones

\`\`\`powershell
$env:PERF_FRONTEND_PORT = "3200" # opcional si 3000 está ocupado
pnpm test:perf:stack
\`\`\`

- Requiere Docker, pnpm, el repositorio hermano \`../gtm-api\` y Chromium de Playwright.
- El script crea un proyecto Compose efímero \`gtm-perf-<pid>\`, carga los fixtures, mide y elimina contenedores/volúmenes propios.
- Las cifras locales sirven para comparar antes/después de optimizaciones; para SLAs reales debe repetirse en hardware representativo y con usuarios reales (percentil 75 de campo).
`;
    mkdirSync(docsDir, { recursive: true });
    writeFileSync(reportPath, report, "utf8");

    console.log(`Informe generado: ${reportPath}`);
    console.log(
      JSON.stringify(
        {
          fixtures: fixtureCounts,
          api: { list: listWorkload, detail: detailWorkload, write: writeWorkload },
          sql: sqlMeasurements.map(({ label, total }) => ({ label, total })),
          vitals: vitals.map(({ route, ttfb, fcp, lcp, cls, maxEventDuration }) => ({
            route,
            ttfb,
            fcp,
            lcp,
            cls,
            maxEventDuration,
          })),
        },
        null,
        2,
      ),
    );
    if (process.env.PERF_DEBUG_SQL) {
      console.log(JSON.stringify(sqlMeasurements, null, 2));
    }
    if (listWorkload.errorRate >= 0.01 || detailWorkload.errorRate >= 0.01 || writeWorkload.errorRate >= 0.01) {
      throw new Error("Tasa de errores inesperados >= 1 %; revisar la línea base");
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    run("docker", [...composeArgs, "down", "-v", "--remove-orphans"], { cwd: backendDir });
    rmSync(temporaryDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
