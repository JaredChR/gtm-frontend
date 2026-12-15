# GTM — Agenda de estudio (Frontend)

Aplicación web de productividad académica construida con **Next.js 16 (App
Router)**, **React 19**, **TypeScript estricto** y **Tailwind CSS 4**. Usa
arquitectura feature-first, **TanStack Query** para estado remoto, **React Hook
Form + Zod** para formularios y la identidad visual «Agenda de estudio» con
temas claro/oscuro, español/inglés y objetivo WCAG 2.2 AA.

## Funcionalidad actual

- **Autenticación v2**: login, registro con Turnstile, restauración de sesión,
  refresh automático, logout y recuperación/restablecimiento de contraseña. La
  sesión viaja en cookies `HttpOnly` del backend; el cliente envía CSRF y nunca
  guarda tokens en `localStorage`/`sessionStorage`.
- **Panel Hoy**: estadísticas reales, agenda del día, próximos vencimientos y
  recordatorios.
- **Tareas**: listado con búsqueda y filtros (estado, prioridad), creación con
  descripción/prioridad/vencimiento, detalle con edición completa, PATCH parcial,
  completar/reabrir y eliminar.
- **Etiquetas y subtareas**: CRUD de etiquetas con color/nombre único y checklist
  de subtareas; asociación de etiquetas a la tarea.
- **Calendario**: vistas mensual y semanal con navegación, agenda del día
  seleccionado y enlaces al detalle.
- **Fechas UTC**: inputs locales convertidos a ISO UTC (`Z`) al guardar y
  presentados en la zona local del navegador; calendario y agenda calculan
  límites locales convertidos a UTC (ver `docs/adr/0003-fechas-utc-cliente.md`).
- **Recordatorios internos**: alta con fecha local convertida a UTC, listado de
  estados, marcado como leído y eliminación.
- **Adjuntos privados**: subida con progreso de estado, descarga autenticada y
  eliminación con validación cliente de tamaño/extensiones.
- **Perfil y seguridad**: edición de nombre/zona horaria, cambio de contraseña,
  listado/revocación de sesiones y eliminación de cuenta.
- **Administración**: salud real del backend solo para rol `ADMIN`.
- **Calidad web**: cabeceras de seguridad/CSP, metadata/OpenGraph, `robots.txt`,
  `sitemap.xml`, `noindex` en rutas privadas y proxy de UX basado en cookie
  (la autorización efectiva siempre reside en el backend).

## Requisitos

- Node.js 24 LTS y pnpm 12 (`pnpm-lock.yaml` versionado).
- API GTM en `http://localhost:2828/api/v2` por defecto.

## Configuración local

```powershell
Copy-Item .env.example .env.local
pnpm install --frozen-lockfile
pnpm dev
```

Variables públicas relevantes (ninguna es secreta):

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Base de la API v2 (`http://localhost:2828/api/v2`) |
| `NEXT_PUBLIC_APP_URL` | URL pública para metadata/sitemap (`http://localhost:3000`) |
| `NEXT_PUBLIC_APP_ENV` | `development`, `staging` o `production` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Site key pública de Turnstile; la clave de prueba solo se permite fuera de producción |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_GITHUB_CLIENT_ID` | OAuth opcional en desarrollo |

No guardes secretos en variables `NEXT_PUBLIC_*` ni en el navegador. Los
client ID públicos solo controlan la visibilidad de los botones; la
configuración real y los secretos viven en el backend. El flujo OAuth v2 lo
gestiona el servidor: el frontend solicita la URL con state/PKCE, redirige al
proveedor y envía `code` + `state` al callback con cookies HttpOnly y CSRF. Los
correos del proveedor deben estar verificados; una colisión con una cuenta
local devuelve conflicto y la vinculación a una cuenta existente se realiza
desde una sesión autenticada.

## Comandos

| Comando | Uso |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm lint` | ESLint |
| `pnpm exec tsc --noEmit` | Verificación de tipos |
| `pnpm test` | Vitest + Testing Library |
| `pnpm test:e2e` | Playwright contra una pila ya levantada (`E2E_BASE_URL`/`E2E_API_URL`) |
| `pnpm test:e2e:stack` | Levanta la demo aislada con Docker Compose y ejecuta Playwright |
| `pnpm test:perf:stack` | Levanta la demo aislada, carga fixtures sintéticos y genera el baseline de rendimiento (API, SQL, Web Vitals) |
| `pnpm capture:evidence` | Levanta la demo aislada con datos sintéticos y genera capturas y video en `docs/presentation/` (`GTM-DOC-001`) |
| `pnpm build` | Build de producción |
| `pnpm start` | Servidor de producción tras el build |

## Docker

La imagen usa salida `standalone` de Next.js, usuario no root y healthcheck en
`/api/health`:

```powershell
docker build `
  --build-arg NEXT_PUBLIC_API_BASE_URL=http://localhost:2828/api/v2 `
  --build-arg NEXT_PUBLIC_APP_URL=http://localhost:3000 `
  --build-arg NEXT_PUBLIC_APP_ENV=development `
  -t gtm-frontend:local .
docker run --rm --name gtm-frontend-check -p 127.0.0.1:3000:3000 gtm-frontend:local
Invoke-RestMethod http://127.0.0.1:3000/api/health
```

- Las variables `NEXT_PUBLIC_*` se incorporan en tiempo de build; usar una site
  key real de Turnstile y `NEXT_PUBLIC_APP_ENV=production` para producción.
- `.env.local` está excluido por `.dockerignore` y nunca se copia a la imagen.
- La demo integrada con backend, MySQL y Mailpit se levanta desde el repositorio
  hermano `gtm-api` con `docker-compose.demo.yml` (ver README de `gtm-api`).

## Estructura

```text
src/
├── app/             # Rutas App Router (públicas y protegidas)
├── config/          # Rutas estáticas
├── features/        # admin, attachments, auth, calendar, dashboard, labels,
│                    # profile, reminders, subtasks, tasks
├── lib/             # api-client con CSRF/refresh, env validado, cabeceras
├── providers/       # Auth, Query, Theme y Language
├── shared/          # UI, layout y componentes compartidos
├── test/            # Utilidades de prueba
└── types/           # Modelos de transporte y presentación
docs/adr/            # Decisiones de arquitectura del cliente
```

## Pruebas

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm build
```

Las pruebas cubren el cliente HTTP (cookies, CSRF, refresh, descarga binaria),
adaptadores de cada feature, formularios de autenticación/recuperación,
cabeceras de seguridad y flujos de UI principales. El CI de GitHub Actions
ejecuta lint, typecheck, tests, build y, en un workflow separado, los E2E de
Playwright contra la demo integrada.

### E2E con Playwright (`GTM-QA-004`)

Los recorridos E2E cubren login/protección de rutas, cookies HttpOnly,
revocación de sesión, preferencias ES/EN y tema, tareas con etiquetas,
subtareas, recordatorios, calendario, aislamiento entre cuentas, perfil,
cambio de contraseña y eliminación de cuenta.

Requisitos: Docker, pnpm y el repositorio hermano `../gtm-api` con
`docker-compose.yml` y `docker-compose.demo.yml`, además de
`pnpm exec playwright install chromium`.

```powershell
pnpm test:e2e:stack
```

- El script crea un proyecto Compose efímero (`gtm-e2e-<pid>`), usa puertos
  `3000/2828/3307/8025` (sobrescribibles con `E2E_FRONTEND_PORT`,
  `E2E_API_PORT`, `E2E_MYSQL_PORT`, `E2E_MAILPIT_PORT`), desactiva Turnstile y
  límites de autenticación mediante `e2e/docker-compose.e2e.yml`, ejecuta
  Playwright con zona horaria `America/Costa_Rica` y elimina sus contenedores
  y volúmenes propios al terminar.
- Para ejecutar solo Playwright contra una pila ya disponible:
  `E2E_BASE_URL=http://localhost:3000 E2E_API_URL=http://localhost:2828/api/v2 pnpm test:e2e`
  (en PowerShell: `$env:E2E_BASE_URL=...`).
- Los usuarios de prueba se crean por API con correos únicos; la suite no usa
  credenciales reales ni datos productivos.
- `e2e/a11y.spec.ts` cubre `GTM-QA-006`: axe-core WCAG 2.2 AA en ES/EN y
  claro/oscuro, reflow a 320 px, enlace de salto, foco visible, errores
  asociados y movimiento reducido. Evidencia y verificación manual pendiente en
  `docs/testing/accessibility-audit.md`.

### Baseline de rendimiento (`GTM-QA-005`)

```powershell
pnpm test:perf:stack
```

El script `scripts/perf-baseline.mjs` crea un proyecto Compose efímero, siembra
100 usuarios y 100 tareas por usuario mediante SQL, registra hardware/versiones,
mide p50/p95/p99 de listado/detalle/escritura con concurrencia 10, cuenta
sentencias de datos por solicitud con `mysql.general_log` y mide TTFB/FCP/LCP/CLS
en Chromium headless. Genera [`docs/testing/performance-baseline.md`](docs/testing/performance-baseline.md)
con cifras, objetivos, hallazgos y limitaciones; requiere el repositorio hermano
`../gtm-api` y Docker.

## Documentación relacionada

- Contrato de API v2 (repositorio backend): `gtm-api/docs/api/v2-contract.md`.
- Arquitectura, rutas y secuencias (`GTM-OSS-004`): [`docs/architecture/overview.md`](docs/architecture/overview.md).
- Decisiones de arquitectura: [`docs/adr/`](docs/adr/) ([índice de ADR](docs/adr/README.md)).
- Matriz de regresión de seguridad (`GTM-QA-007`): [`docs/security/regression-matrix.md`](docs/security/regression-matrix.md).
- Cadena de suministro, acciones e imágenes fijadas (`GTM-DEP-007`): [`docs/operations/supply-chain.md`](docs/operations/supply-chain.md).
- Revisión de herramientas frontend (`GTM-DEP-006`): [`docs/operations/tooling.md`](docs/operations/tooling.md).
- Validación de release (`GTM-QA-008`): [`docs/operations/release-validation.md`](docs/operations/release-validation.md).
- Despliegue productivo de referencia (`GTM-INFRA-008`): [`docs/operations/production-deployment.md`](docs/operations/production-deployment.md).
- Evidencia visual con datos sintéticos (`GTM-DOC-001`): [`docs/presentation/evidence.md`](docs/presentation/evidence.md).
- Licencia MIT: [LICENSE](./LICENSE).

## Contribución y gobernanza

- Guía de contribución: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Código de conducta: [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)
- Política de seguridad: [`SECURITY.md`](SECURITY.md)
- Guía para agentes de desarrollo: [`AGENTS.md`](AGENTS.md)

## Licencia

MIT.
