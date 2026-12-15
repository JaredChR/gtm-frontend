# Revisión de herramientas frontend (`GTM-DEP-006`)

- Fecha: 2026-12-15
- Criterio: actualizar grupos compatibles con Node 24/pnpm 12 y dejar las
  actualizaciones mayores para validación de `GTM-DEP-005`.

## Versiones verificadas

| Herramienta | Versión | Decisión |
|---|---|---|
| Node.js / pnpm | 24 / 12.15.0 | Fijados en CI/Dockerfile; lockfile versionado |
| Next.js / React | 16.5.1 / 19.3.1 | Baseline con parches de seguridad aplicados |
| TypeScript | 5.x | Verificación `tsc --noEmit` en CI |
| Tailwind CSS y `@tailwindcss/postcss` | 4.3.5 | Actualizados desde 4.1.17 en conjunto; build y variante `dark` por `data-theme` verificados |
| `date-fns` | 4.4.0 | Actualizado desde 4.1.0 (minor compatible) |
| Vitest / Testing Library | 4.0.14 / 16.3.0 | 20 archivos y 66 pruebas OK; salto mayor a Vitest 5 queda pendiente de evaluación |
| jsdom | 27.2.0 | Salto mayor a 31.x queda pendiente de evaluación |
| `@types/node` | 24.19.5 | Alineado con Node 24; no se adopta 26.x todavía |
| ESLint / `eslint-config-next` | 9.x / 16.5.1 | Sin errores; warnings existentes documentados |
| Playwright / axe-core | 1.66.0 / 4.14.1 | E2E y accesibilidad en CI |
| Prettier | 3.7.1 | Formato disponible para contribuciones |

## Verificación tras actualizar Tailwind y date-fns

- `pnpm lint`: 0 errores.
- `pnpm exec tsc --noEmit`: OK.
- `pnpm test`: 20 archivos, 66 pruebas OK.
- `pnpm build`: OK.
- `pnpm test:e2e:stack`: 11/11 pruebas E2E y accesibilidad OK.

## Riesgos y seguimiento

- Las PRs mayores de Dependabot (Vitest 5, jsdom 31, `@types/node` 26 y
  actualizaciones mayores de acciones) permanecen abiertas hasta su validación
  conjunta en `GTM-DEP-005`/`GTM-DEP-007`.
