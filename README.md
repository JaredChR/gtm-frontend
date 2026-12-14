# GTM — Agenda de estudio (Frontend)

Aplicación web de productividad académica construida con **Next.js 16 (App Router)**,
React 19, TypeScript estricto y Tailwind CSS 4. Usa una arquitectura
**feature-first**, TanStack Query para estado remoto y React Hook Form + Zod
para formularios. La identidad visual aprobada es «Agenda de estudio», con temas
claro y oscuro, español e inglés y objetivo WCAG 2.2 AA.

## Funcionalidad actual

- Sesión web v2 con cookies HttpOnly administradas por Spring Boot:
  login, registro, restauración de sesión, renovación automática y logout.
- Listado real de tareas (`/api/v2/tareas`), creación rápida, detalle,
  completar/reabrir y eliminar con TanStack Query.
- Proxy de Next.js (`src/proxy.ts`) para redirección de UX según la cookie de
  sesión; la autorización efectiva siempre reside en el backend.
- Formularios de autenticación con Turnstile y OAuth opcional cuando se
  configuran los client ID públicos.

## Requisitos

- Node.js 24 LTS y pnpm 12 (`pnpm-lock.yaml` versionado).
- API GTM disponible (por defecto `http://localhost:2828/api/v2`).

## Configuración local

```powershell
Copy-Item .env.example .env.local
pnpm install --frozen-lockfile
pnpm dev
```

`.env.example` no contiene secretos e incluye la site key oficial de prueba de
Turnstile. Los client ID de Google/GitHub son opcionales y deben ser públicos.
No guardes secretos en variables `NEXT_PUBLIC_*` ni en el navegador.

## Comandos

| Comando | Uso |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm lint` | ESLint |
| `pnpm exec tsc --noEmit` | Verificación de tipos |
| `pnpm test` | Vitest + Testing Library |
| `pnpm build` | Build de producción |

## Estructura

```text
src/
├── app/             # Rutas App Router y layouts
├── config/          # Rutas estáticas
├── features/        # auth, tasks, labels, attachments, reminders, calendar, profile, admin
├── lib/             # api-client con CSRF/refresh, env validado, utilidades
├── providers/       # Auth, Query, Theme y Language
├── shared/          # UI y componentes compartidos
├── test/            # Utilidades de prueba
└── types/           # Modelos de transporte y presentación
```

## Licencia

MIT. Consulta [LICENSE](./LICENSE).
