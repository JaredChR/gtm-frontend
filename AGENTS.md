# Guía para agentes de desarrollo - GTM Frontend

Esta guía permite trabajar directamente desde `gtm-frontend` sin depender del
workspace padre. Cuando el repositorio forme parte de `H:/GTM`, prevalecen las
instrucciones del `AGENTS.md` central y el plan maestro
(`H:/GTM/gtm-production-readiness-master-plan.md`).

## Contexto

GTM Frontend es la aplicación web de una agenda académica personal. Usa
Next.js 16 (App Router), React 19, TypeScript estricto, Tailwind CSS 4,
TanStack Query 5, React Hook Form, Zod, Vitest/Testing Library y Playwright.
La identidad visual es «Agenda de estudio» con temas claro/oscuro, ES/EN y
objetivo WCAG 2.2 AA.

## Estructura

```text
src/
├── app/            # Rutas App Router: públicas, protegidas y /api/health
├── config/         # Rutas estáticas y configuración de UI
├── features/       # admin, attachments, auth, calendar, dashboard, labels,
│                   # profile, reminders, subtasks, tasks
│   ├── components/
│   ├── containers/
│   └── lib/
├── lib/            # api-client, env validado, security-headers, fechas UTC
├── providers/      # Auth, Query, Theme y Language
├── shared/         # UI, layout y componentes compartidos
├── test/           # Utilidades de prueba
└── types/          # Modelos de transporte y presentación
docs/               # ADR, arquitectura, testing, operaciones y seguridad
```

## Comandos de referencia (PowerShell)

```powershell
pnpm install --frozen-lockfile
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm build
pnpm dev
pnpm test:e2e:stack   # requiere Docker y ../gtm-api
```

Mantén Node 24 LTS, pnpm 12 y `pnpm-lock.yaml`; no cambies de gestor de
paquetes ni actualices mayores sin validar el plan.

## Flujo obligatorio

1. Comprueba rama, `git status`, `git diff` y `git diff --cached`; preserva
   cambios ajenos.
2. Trabaja en una rama corta desde `main` actualizada y usa Conventional
   Commits. No hagas push directo a `main` ni reescribas historial público.
3. Antes de modificar comportamiento, añade una prueba que reproduzca el
   defecto o demuestre el requisito.
4. Mantén el contrato con `gtm-api` (`docs/api/v2-contract.md` en el backend);
   comprueba DTO reales antes de cambiar tipos de transporte.
5. Ejecuta lint, tipos, unitarias, build y E2E/accesibilidad si aplica.
6. Al terminar, revisa el diff, informa resultados reales, limitaciones y
   riesgos residuales.

Commits y pushes requieren autorización explícita del propietario o de la
tarea en curso. Los cambios de alcance, licencias, dependencias mayores o
despliegues también requieren aprobación.

## Reglas de frontend y seguridad

- TypeScript estricto; evita `any` y conversiones injustificadas.
- Server Components por defecto; Client Components para interacción, estado y
  APIs del navegador. Respeta APIs asíncronas de Next.js 16.
- TanStack Query para estado remoto e invalidación; React Hook Form + Zod
  para formularios. Limpia cachés al cambiar de usuario/sesión.
- Usa `src/lib/api-client.ts`: cookies `HttpOnly` con `credentials: include`,
  CSRF (`XSRF-TOKEN`/`X-XSRF-TOKEN`), refresh automático de una sola ejecución
  ante 401 en lecturas y reintento de CSRF ante 403. Nunca uses
  `localStorage`/`sessionStorage` para identidad o tokens.
- Fechas: inputs `datetime-local` se convierten a UTC ISO (`Z`) al enviar y se
  muestran en la zona del perfil; el calendario calcula límites locales y los envía en
  UTC (ADR-0003).
- Textos visibles en catálogos ES/EN; no hardcodees textos privados.
- Respeta tokens semánticos, ambos temas y WCAG 2.2 AA: semántica HTML,
  etiquetas, teclado, foco visible, errores accesibles, contraste 4.5:1/3:1,
  movimiento reducido, reflow a 320 px y objetivos táctiles ~44 px.
- Cabeceras/CSP en `src/lib/security-headers.ts` y `next.config.ts`; `noindex`
  en rutas privadas. `SessionGuard` es solo UX.
- Sin mocks en flujos definitivos; diseña carga, error, vacío y éxito.
- No incluyas secretos en `NEXT_PUBLIC_*`, commits, logs ni documentación.

## Pruebas

Vitest + Testing Library cubren cliente HTTP, adaptadores, formularios,
cabeceras y UI. Playwright (`e2e/`) cubre flujos completos, regresión de
seguridad y axe WCAG 2.2 AA en ES/EN y temas claro/oscuro. La verificación
manual de accesibilidad pendiente se documenta en
`docs/testing/accessibility-audit.md`.

## Documentación

- Arquitectura y secuencias: `docs/architecture/overview.md`.
- Decisiones: `docs/adr/` (índice en `docs/adr/README.md`).
- Seguridad: `docs/security/regression-matrix.md`.
- Operación, herramientas y release: `docs/operations/`.
- Baseline de rendimiento: `docs/testing/performance-baseline.md`.
- Contribución y gobernanza: `CONTRIBUTING.md`, `SECURITY.md`,
  `CODE_OF_CONDUCT.md`.

## Inicio y cierre de cada cambio

**Al empezar**, lee `docs/ESTADO.md` y revisa solo lo relacionado con la tarea y lo que
cambió desde el último commit revisado (`git log <commit>..HEAD`). No audites todo
el proyecto, salvo que el propietario lo pida o la documentación no coincida con el
código. Si el archivo no existe, créalo breve y solo con lo que compruebes.

**Al terminar**, antes de dar la tarea por cerrada:

1. Actualiza `docs/ESTADO.md`, de una página como máximo: arquitectura,
   versión, riesgos, pendientes y último commit revisado. Anota el commit de
   `main` del que partió el cambio y el número de PR, porque el hash de la rama
   puede desaparecer al fusionar.
2. Si hubo una decisión importante, escribe un ADR en `docs/adr/` con el motivo y lo que
   se descartó.
3. Explica en el PR, o en el commit si no hay PR, la causa, la solución y las
   pruebas ejecutadas con su resultado. Enlaza el issue si existe.
4. Cambia este archivo solo si cambió la forma de correr, probar o publicar, o si
   apareció una trampa que otro agente deba conocer.
5. Si tienes el MCP `jcr` y el proyecto tiene ficha, actualiza en ella el próximo
   paso y la bitácora. Marca una tarea como hecha solo si el propietario lo confirma.
   Si no está disponible, dilo en el resumen final.

Los cambios de documentación van en la misma rama que el código. Estas reglas no
autorizan a hacer push, fusionar ni publicar.

Este repositorio es público: en estos archivos no van datos personales, rutas
privadas, credenciales ni fallos de seguridad sin corregir. Esos fallos se avisan
al propietario en privado.
