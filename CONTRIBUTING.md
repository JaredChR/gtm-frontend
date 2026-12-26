# Contribuir a GTM Frontend

Gracias por tu interés en GTM Frontend. Este documento describe cómo preparar
el entorno, proponer cambios y abrir un pull request.

## Antes de empezar

- Para vulnerabilidades o credenciales expuestas, sigue
  [`SECURITY.md`](SECURITY.md); no abras un issue público con datos sensibles.
- Respeta el [`CÓDIGO DE CONDUCTA`](CODE_OF_CONDUCT.md).
- Si trabajas dentro del workspace `H:/GTM`, lee el `AGENTS.md` central y el
  plan maestro antes de cambios significativos.
- Consulta el contrato de API v2 en el repositorio hermano `gtm-api`
  (`docs/api/v2-contract.md`) antes de modificar modelos de transporte.

## Entorno de desarrollo

Requisitos:

- Node.js 24 LTS y pnpm 12 (`pnpm-lock.yaml` versionado). No cambies el gestor
  de paquetes sin autorización.
- Opcional: Docker para la pila demo/E2E y el repositorio hermano
  `../gtm-api` para `pnpm test:e2e:stack`.

```powershell
Copy-Item .env.example .env.local
pnpm install --frozen-lockfile
pnpm dev
```

La API por defecto está en `http://localhost:2828/api/v2`. Las variables
`NEXT_PUBLIC_*` son públicas en el bundle; nunca coloques secretos en ellas.

## Flujo de trabajo

1. Actualiza `main` y crea una rama corta desde ella:
   `feature/<id>-descripcion`, `fix/<id>-descripcion`,
   `docs/<id>-descripcion`, `chore/<id>-descripcion` o
   `security/<id>-descripcion`.
2. Haz cambios pequeños y coherentes con el alcance del PR.
3. Para cambios de comportamiento, escribe primero una prueba que reproduzca
   el defecto o demuestre el requisito.
4. Ejecuta las verificaciones correspondientes.
5. Abre un PR a `main` con objetivo, tarea `GTM-*`, pruebas ejecutadas,
   riesgos y rollback. Se prefiere squash merge y checks verdes.
6. No hagas push directo a `main` ni reescribas historial público sin
   autorización.

Usa Conventional Commits (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`,
`chore:`, `build:`, `ci:`, `perf:`, `security:`). No mezcles actualizaciones de
dependencias, refactorizaciones y funcionalidades independientes en un mismo
commit.

## Convenciones técnicas

- TypeScript estricto; evita `any` y conversiones injustificadas.
- Arquitectura feature-first: `src/features/<feature>/components`,
  `containers` y `lib`; lo compartido en `src/shared`, `src/lib`,
  `src/providers`, `src/types` y `src/app`.
- Prefiere Server Components; usa Client Components para interacción, estado
  y APIs del navegador. Respeta las APIs asíncronas de Next.js 16.
- TanStack Query para estado remoto e invalidación; React Hook Form + Zod
  para formularios.
- Usa el cliente HTTP compartido (`src/lib/api-client.ts`) para sesión,
  autorización, CSRF, refresh y errores. Los tokens nunca se guardan en
  `localStorage`/`sessionStorage`.
- Separa modelos de transporte y presentación. Mantén los textos visibles en
  los catálogos ES/EN.
- Respeta la identidad visual «Agenda de estudio», temas claro/oscuro y
  tokens semánticos. Objetivo WCAG 2.2 AA: HTML semántico, etiquetas
  asociadas, teclado, foco visible, errores accesibles, contraste y
  movimiento reducido; reflow a 320 px.
- No uses el almacenamiento del navegador como fuente de identidad.
- No dejes mocks en flujos definitivos.

## Pruebas y verificación

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm build
```

Para los flujos completos y accesibilidad automatizada (requiere Docker y
`../gtm-api`):

```powershell
pnpm test:e2e:stack
```

El CI ejecuta lint, tipos, pruebas unitarias, hadolint, build y Playwright E2E
en un workflow separado. Añade o actualiza pruebas para formularios,
adaptadores, contratos y flujos modificados.

## Documentación y decisiones

- Actualiza README y documentación afectada.
- `README.md` (inglés, principal) y `README.es.md` (español) deben mantenerse
  sincronizados: cualquier cambio en uno se refleja en el otro dentro del
  mismo PR.
- Las decisiones duraderas se documentan como ADR numerado en `docs/adr/`;
  consulta el [índice de ADR](docs/adr/README.md).
- La visión de componentes, rutas y secuencias está en
  `docs/architecture/overview.md`.

## Seguridad

- Nunca incluyas secretos, tokens reales, `.env.local` ni datos de usuarios en
  commits, PRs, logs o documentación.
- Mantén cabeceras de seguridad/CSP, `noindex` en rutas privadas y
  redirecciones de `SessionGuard` sin sustituir la autorización del backend.
- Valida entradas en cliente sin confiar en ello como control de seguridad.
- No ejecutes pruebas intrusivas contra sistemas externos.

## Licencia

Al contribuir aceptas que tu aportación se distribuya bajo la licencia MIT de
este repositorio (`LICENSE`).
