import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backendDir = process.env.E2E_BACKEND_DIR
  ? path.resolve(process.env.E2E_BACKEND_DIR)
  : path.resolve(repoRoot, "..", "gtm-api");

const frontendPort = process.env.E2E_FRONTEND_PORT ?? "3000";
const apiPort = process.env.E2E_API_PORT ?? "2828";
const mysqlPort = process.env.E2E_MYSQL_PORT ?? "3307";
const mailpitPort = process.env.E2E_MAILPIT_PORT ?? "8025";
const projectName = `gtm-e2e-${process.pid}`;
const appUrl = `http://localhost:${frontendPort}`;
const apiUrl = `http://localhost:${apiPort}`;
const temporaryDir = mkdtempSync(path.join(tmpdir(), "gtm-e2e-"));
const envFile = path.join(temporaryDir, "e2e.env");
const overrideFile = path.join(repoRoot, "e2e", "docker-compose.e2e.yml");

const envContent = [
  "DB_NAME=gtm_e2e",
  "DB_USERNAME=gtm_e2e",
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
  `NEXT_PUBLIC_API_BASE_URL=${apiUrl}/api/v2`,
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

let exitCode = 1;
try {
  const up = run("docker", [...composeArgs, "up", "--build", "-d", "--wait"], {
    cwd: backendDir,
  });
  if (up !== 0) {
    throw new Error(`docker compose up falló con código ${up}`);
  }
  // El contrato de la API real (gtm-api main en CI) debe coincidir con el
  // snapshot del que salen los tipos del frontend (ADR-0005).
  const contract = run("node", ["scripts/openapi.mjs", "check-snapshot"], {
    cwd: repoRoot,
    env: { ...process.env, OPENAPI_URL: `${apiUrl}/v3/api-docs` },
  });
  if (contract !== 0) {
    throw new Error("El contrato OpenAPI de la API difiere del snapshot del frontend.");
  }
  const status = run("pnpm", ["exec", "playwright", "test"], {
    cwd: repoRoot,
    env: {
      ...process.env,
      E2E_BASE_URL: appUrl,
      E2E_API_URL: `${apiUrl}/api/v2`,
    },
  });
  exitCode = status;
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
