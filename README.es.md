[English](README.md) · **Español**

# GTM — Agenda de estudio (Frontend)

GTM (Gestor de Tareas Moderno) es una aplicación web de productividad
académica para estudiantes: tareas, materias/etiquetas, calendario y
recordatorios en un único lugar. Este repositorio contiene el cliente web,
construido con **Next.js 16 (App Router)**, **React 19**, **TypeScript
estricto** y **Tailwind CSS 4**. Usa arquitectura feature-first, **TanStack
Query** para estado remoto, **React Hook Form + Zod** para formularios y la
identidad visual «Agenda de estudio» con temas claro/oscuro, español/inglés y
objetivo WCAG 2.2 AA.

El backend (Spring Boot, MySQL, API REST v2) vive en el repositorio hermano
[**gtm-api**](https://github.com/JaredChR/gtm-api).

## Estado del proyecto

- **Primera versión pública: [v1.0.0](https://github.com/JaredChR/gtm-frontend/releases/tag/v1.0.0)**
  (2026-12-21), requiere gtm-api v2.0.0. Las verificaciones automatizadas
  pasan (ver [Pruebas](#pruebas)) y un recorrido manual de accesibilidad con
  NVDA, zoom al 200 % y móvil real no encontró incidencias (`GTM-QA-006`); no
  es una certificación de conformidad WCAG. Detalle en
  [`docs/operations/release-validation.md`](docs/operations/release-validation.md)
  y [`docs/testing/accessibility-audit.md`](docs/testing/accessibility-audit.md).
- **Sin despliegue público.** El proyecto se ejecuta como demo local
  reproducible. La configuración de producción de referencia está preparada
  en
  [`docs/operations/production-deployment.md`](docs/operations/production-deployment.md),
  pendiente de proveedor y autorización.
- No se ha publicado ningún tag, release ni imagen en un registro externo.

## Capturas

Capturas reales de la demo local con datos exclusivamente sintéticos. El
conjunto completo y el video de demostración están en
[`docs/presentation/evidence.md`](docs/presentation/evidence.md).

![Inicio «Hoy» en tema claro: saludo, captura rápida de tareas, agenda del día, mini calendario mensual y próximos 7 días](docs/presentation/screenshots/02-dashboard-claro.png)

![Vista semanal del calendario con las tareas ubicadas en su día de vencimiento](docs/presentation/screenshots/06-calendario-semana.png)

<img src="docs/presentation/screenshots/09-movil-tareas.png" alt="Listado de tareas en un viewport móvil de 390 px con búsqueda, filtros y estados" width="320">

## Funcionalidad actual

- **Portada pública** con recorrido de funciones y página de términos.
- **Autenticación v2**: login, registro con Turnstile, restauración de sesión,
  refresh automático, logout y recuperación/restablecimiento de contraseña.
  OAuth (Google/GitHub) opcional en desarrollo. La sesión viaja en cookies
  `HttpOnly` del backend; el cliente envía CSRF y nunca guarda tokens en
  `localStorage`/`sessionStorage`.
- **Inicio «Hoy»**: captura rápida de tareas, agenda del día, tareas vencidas
  con opción de moverlas a hoy, mini calendario, próximos 7 días,
  recordatorios y estadísticas reales.
- **Tareas**: listado con búsqueda y filtros (estado, prioridad), creación con
  descripción/prioridad/vencimiento, detalle con edición completa, PATCH
  parcial, completar/reabrir y eliminar.
- **Etiquetas y subtareas**: CRUD de etiquetas con color/nombre único y
  checklist de subtareas; asociación de etiquetas a la tarea.
- **Calendario**: vistas mensual y semanal con navegación, agenda del día
  seleccionado y enlaces al detalle.
- **Fechas UTC**: inputs locales convertidos a ISO UTC (`Z`) al guardar y
  presentados en la zona local del navegador; calendario y agenda calculan
  límites locales convertidos a UTC (ver
  [ADR-0003](docs/adr/0003-fechas-utc-cliente.md)).
- **Recordatorios internos**: alta con fecha local convertida a UTC, listado
  de estados, marcado como leído y eliminación.
- **Adjuntos privados**: subida con progreso de estado, descarga autenticada y
  eliminación con validación cliente de tamaño/extensiones.
- **Perfil y seguridad**: edición de nombre/zona horaria, cambio de
  contraseña, listado/revocación de sesiones y eliminación de cuenta.
- **Administración**: salud real del backend solo para rol `ADMIN`.
- **Preferencias**: tema claro/oscuro e idioma español/inglés.
- **Calidad web**: cabeceras de seguridad/CSP, metadata/OpenGraph,
  `robots.txt`, `sitemap.xml`, `noindex` en rutas privadas y redirección
  al acceso sin sesión (la autorización efectiva siempre reside en el backend).

## Arquitectura

Cliente Next.js feature-first que consume exclusivamente la API REST v2 de
`gtm-api` mediante un cliente HTTP compartido (cookies, CSRF y refresh). Cada
funcionalidad vive en `src/features/<feature>/` con `components`,
`containers` y `lib`.

```text
src/
├── app/             # Rutas App Router (públicas y protegidas)
├── config/          # Rutas y datos públicos del sitio
├── features/        # admin, app-shell, attachments, auth, calendar,
│                    # dashboard, labels, landing, profile, reminders,
│                    # subtasks, tasks
├── lib/             # api-client con CSRF/refresh, env validado, cabeceras
├── providers/       # Auth, Query, Theme y Language
├── shared/          # UI, layout, marca y componentes compartidos
├── test/            # Utilidades de prueba
└── types/           # Modelos de presentación; generated/ con los tipos de la API
docs/adr/            # Decisiones de arquitectura del cliente
```

Más detalle:

- Arquitectura, rutas y secuencias (`GTM-OSS-004`):
  [`docs/architecture/overview.md`](docs/architecture/overview.md).
- Decisiones de arquitectura: [índice de ADR](docs/adr/README.md).
- Sistema visual «Agenda de estudio»:
  [`docs/design/system.md`](docs/design/system.md).

## Stack

Versiones declaradas en [`package.json`](package.json) (resueltas en
`pnpm-lock.yaml`):

| Área | Tecnología |
|---|---|
| Framework | Next.js 16.5.2 (App Router, salida `standalone`), React / React DOM 19.3.1 |
| Lenguaje | TypeScript 5 (estricto) |
| Estilos | Tailwind CSS 4.3.5, `class-variance-authority`, `tailwind-merge`, `lucide-react` |
| Estado remoto | TanStack Query 5 |
| Formularios | React Hook Form 7 + Zod 4.6.7 |
| Fechas | date-fns 4.4.0 |
| Pruebas | Vitest 5.1.2, Testing Library, jsdom, Playwright 1.66, `@axe-core/playwright` |
| Calidad | ESLint 9 (`eslint-config-next`), Prettier 3 |

## Requisitos

- Node.js 24 LTS y pnpm 12 (`pnpm-lock.yaml` versionado).
- API GTM en `http://localhost:2828/api/v2` por defecto (repositorio
  [gtm-api](https://github.com/JaredChR/gtm-api)).
- Para E2E, rendimiento y evidencia visual: Docker, el repositorio hermano
  `../gtm-api` (con `docker-compose.yml` y `docker-compose.demo.yml`) y
  Chromium de Playwright (`pnpm exec playwright install chromium`).

## Instalación

```powershell
git clone https://github.com/JaredChR/gtm-frontend.git
cd gtm-frontend
Copy-Item .env.example .env.local
pnpm install --frozen-lockfile
```

Para E2E y la demo integrada, clona también
[gtm-api](https://github.com/JaredChR/gtm-api) como directorio hermano
(`../gtm-api`).

## Configuración

Variables públicas relevantes (ninguna es secreta), definidas en
[`.env.example`](.env.example):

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
proveedor y envía `code` + `state` al callback con cookies HttpOnly y CSRF.
Los correos del proveedor deben estar verificados; una colisión con una
cuenta local devuelve conflicto y la vinculación a una cuenta existente se
realiza desde una sesión autenticada.

## Ejecución

Con la API disponible en `NEXT_PUBLIC_API_BASE_URL`:

```powershell
pnpm dev
```

La aplicación queda en `http://localhost:3000`. La demo integrada con
backend, MySQL y Mailpit se levanta desde el repositorio hermano `gtm-api`
con `docker-compose.demo.yml` (ver el README de `gtm-api`).

### Comandos

| Comando | Uso |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm lint` | ESLint |
| `pnpm exec tsc --noEmit` | Verificación de tipos |
| `pnpm test` | Vitest + Testing Library |
| `pnpm test:watch` | Vitest en modo watch |
| `pnpm openapi:snapshot` | Actualiza `openapi/gtm-api-v2.json` desde una API en ejecución (`OPENAPI_URL`, por defecto `http://localhost:2828/v3/api-docs`) |
| `pnpm openapi:types` | Regenera `src/types/generated/api-v2.ts` desde el snapshot |
| `pnpm openapi:check` | Falla si los tipos generados no corresponden al snapshot (se ejecuta en CI) |
| `pnpm test:e2e` | Playwright contra una pila ya levantada (`E2E_BASE_URL`/`E2E_API_URL`) |
| `pnpm test:e2e:stack` | Levanta la demo aislada con Docker Compose y ejecuta Playwright |
| `pnpm test:perf:stack` | Levanta la demo aislada, carga fixtures sintéticos y genera el baseline de rendimiento (API, SQL, Web Vitals) |
| `pnpm capture:evidence` | Levanta la demo aislada con datos sintéticos y genera capturas y video en `docs/presentation/` (`GTM-DOC-001`) |
| `pnpm build` | Build de producción |
| `pnpm start` | Servidor de producción tras el build |

### Docker

La imagen usa salida `standalone` de Next.js, usuario no root y healthcheck
en `/api/health`:

```powershell
docker build `
  --build-arg NEXT_PUBLIC_API_BASE_URL=http://localhost:2828/api/v2 `
  --build-arg NEXT_PUBLIC_APP_URL=http://localhost:3000 `
  --build-arg NEXT_PUBLIC_APP_ENV=development `
  -t gtm-frontend:local .
docker run --rm --name gtm-frontend-check -p 127.0.0.1:3000:3000 gtm-frontend:local
Invoke-RestMethod http://127.0.0.1:3000/api/health
```

- Las variables `NEXT_PUBLIC_*` se incorporan en tiempo de build; usar una
  site key real de Turnstile y `NEXT_PUBLIC_APP_ENV=production` para
  producción.
- `.env.local` está excluido por `.dockerignore` y nunca se copia a la imagen.

## Pruebas

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm build
```

Cifras de referencia de la última validación (2026-12-21, ver
[`docs/operations/release-validation.md`](docs/operations/release-validation.md)):

| Comprobación | Resultado |
|---|---|
| `pnpm lint` | 0 errores, 0 warnings |
| `pnpm exec tsc --noEmit` | OK |
| `pnpm test` | 51 archivos / 255 pruebas OK |
| `pnpm build` | Build standalone OK |
| `pnpm test:e2e:stack` | 18/18 pruebas E2E, incluidas seguridad y axe WCAG 2.2 AA |
| `pnpm test:perf:stack` | Baseline reproducible API/SQL/Web Vitals |
| `pnpm capture:evidence` | 9 capturas y `demo.webm` regenerados |

Las pruebas unitarias cubren el cliente HTTP (cookies, CSRF, refresh,
descarga binaria), adaptadores de cada feature, formularios de
autenticación/recuperación, cabeceras de seguridad y flujos de UI
principales. El CI de GitHub Actions ejecuta lint, typecheck, tests, hadolint
y build y, en un workflow separado, los E2E de Playwright contra la demo
integrada; workflows adicionales ejecutan CodeQL y Trivy con SBOM.

### E2E con Playwright (`GTM-QA-004`)

Los recorridos E2E cubren login/protección de rutas, cookies HttpOnly,
revocación de sesión, preferencias ES/EN y tema, tareas con etiquetas,
subtareas, recordatorios, calendario, aislamiento entre cuentas, perfil,
cambio de contraseña y eliminación de cuenta.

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
- `e2e/a11y.spec.ts` y `e2e/a11y-zoom-dialog.spec.ts` cubren `GTM-QA-006`:
  axe-core WCAG 2.2 AA en ES/EN y claro/oscuro, reflow a 320 px, zoom al
  200 %, enlace de salto, foco visible, teclado en diálogos, errores asociados
  y movimiento reducido. La auditoría automática no acredita conformidad por sí
  sola; la evidencia y la verificación manual (NVDA, zoom al 200 %, móvil real)
  están en
  [`docs/testing/accessibility-audit.md`](docs/testing/accessibility-audit.md).

### Baseline de rendimiento (`GTM-QA-005`)

```powershell
pnpm test:perf:stack
```

El script `scripts/perf-baseline.mjs` crea un proyecto Compose efímero,
siembra 100 usuarios y 100 tareas por usuario mediante SQL, registra
hardware/versiones, mide p50/p95/p99 de listado/detalle/escritura con
concurrencia 10, cuenta sentencias de datos por solicitud con
`mysql.general_log` y mide TTFB/FCP/LCP/CLS en Chromium headless. Genera
[`docs/testing/performance-baseline.md`](docs/testing/performance-baseline.md)
con cifras, objetivos, hallazgos y limitaciones; requiere el repositorio
hermano `../gtm-api` y Docker.

### Evidencia visual (`GTM-DOC-001`)

```powershell
pnpm capture:evidence
```

Levanta una pila temporal con datos sintéticos, regenera las capturas de
`docs/presentation/screenshots/` y el video `docs/presentation/demo.webm`, y
elimina sus contenedores y volúmenes al terminar. Ver
[`docs/presentation/evidence.md`](docs/presentation/evidence.md).

## Contrato de API

El frontend consume la API REST v2. La fuente de verdad del contrato es el
documento OpenAPI del backend, descrito en
[`gtm-api/docs/api/v2-contract.md`](https://github.com/JaredChR/gtm-api/blob/main/docs/api/v2-contract.md).

Los tipos de transporte se generan, no se escriben a mano (ADR-0005):

- `openapi/gtm-api-v2.json` es un snapshot revisado de `/v3/api-docs` (solo rutas v2).
- `src/types/generated/api-v2.ts` se genera desde él con `openapi-typescript`.
  No se edita; los servicios crean alias, por ejemplo `ApiSchema<"TareaDto">`.
- El CI falla si los tipos no corresponden al snapshot, y la pila E2E falla si
  la API en ejecución (gtm-api `main`) difiere del snapshot.

Para incorporar un cambio de la API: fusionar primero el backend, levantar la
API y ejecutar `pnpm openapi:snapshot && pnpm openapi:types`; después revisar el
diff del snapshot.

## Seguridad

- La sesión vive en cookies `HttpOnly` emitidas por `gtm-api`; las escrituras
  envían el token CSRF y el cliente nunca guarda tokens en `localStorage` o
  `sessionStorage`.
- Solo variables `NEXT_PUBLIC_*` públicas se incorporan al bundle; los
  secretos viven en el backend.
- `next.config.ts` aplica cabeceras de seguridad y CSP; `SessionGuard` no
  sustituye la autorización del backend.
- Reporta vulnerabilidades de forma privada según [`SECURITY.md`](SECURITY.md).
- Matriz de regresión de seguridad (`GTM-QA-007`):
  [`docs/security/regression-matrix.md`](docs/security/regression-matrix.md).
- Cadena de suministro, acciones e imágenes fijadas (`GTM-DEP-007`):
  [`docs/operations/supply-chain.md`](docs/operations/supply-chain.md).

## Contribución

- Guía de contribución: [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Código de conducta: [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
- Guía para agentes de desarrollo: [`AGENTS.md`](AGENTS.md).
- Historial de cambios: [`CHANGELOG.md`](CHANGELOG.md).

### Mantener las traducciones sincronizadas

`README.md` (inglés) es el README principal y `README.es.md` su versión en
español. Cualquier cambio en uno debe reflejarse en el otro dentro del mismo
pull request.

## Documentación relacionada

- Revisión de herramientas frontend (`GTM-DEP-006`):
  [`docs/operations/tooling.md`](docs/operations/tooling.md).
- Validación de release (`GTM-QA-008`):
  [`docs/operations/release-validation.md`](docs/operations/release-validation.md).
- Despliegue productivo de referencia (`GTM-INFRA-008`):
  [`docs/operations/production-deployment.md`](docs/operations/production-deployment.md).
- Evidencia visual con datos sintéticos (`GTM-DOC-001`):
  [`docs/presentation/evidence.md`](docs/presentation/evidence.md).

## Hoja de ruta

Consulta [`ROADMAP.md`](ROADMAP.md).

## Licencia

Distribuido bajo la licencia MIT. Ver [`LICENSE`](LICENSE). Las licencias de
terceros (incluidas las fuentes Geist bajo OFL-1.1 y las notas LGPL de
libvips) se recogen en [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

## Repositorio relacionado

- Backend (API REST v2, Spring Boot, MySQL):
  [JaredChR/gtm-api](https://github.com/JaredChR/gtm-api).
