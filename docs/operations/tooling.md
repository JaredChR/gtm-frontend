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
| Vitest / Testing Library | 5.1.2 / 16.3.0 | Actualizado desde 4.0.14; 20 archivos y 66 pruebas OK |
| jsdom | 31.2.0 | Actualizado desde 27.2.0; pruebas y E2E OK |
| `@types/node` | 24.19.5 | Alineado con Node 24 LTS; no se adopta 26.x mientras el runtime siga en 24 |
| ESLint / `eslint-config-next` | 9.x / 16.5.1 | Sin errores; warnings existentes documentados |
| Playwright / axe-core | 1.66.0 / 4.14.1 | E2E y accesibilidad en CI |
| Prettier | 3.7.1 | Formato disponible para contribuciones |

## Verificación tras actualizar Tailwind, date-fns, Vitest y jsdom

- `pnpm lint`: 0 errores.
- `pnpm exec tsc --noEmit`: OK.
- `pnpm test`: 20 archivos, 66 pruebas OK.
- `pnpm build`: OK.
- `pnpm test:e2e:stack`: 11/11 pruebas E2E y accesibilidad OK.

## Riesgos y seguimiento

- Node 24 LTS y pnpm 12.15.0 se mantienen fijados en CI/Dockerfile; actualizar a
  Node 26 y `@types/node` 26 requiere validar soporte de dependencias y se deja
  como actualización controlada posterior.
- Las actualizaciones mayores de acciones (`checkout`, `setup-node`,
  `pnpm/action-setup`, `upload-artifact`) permanecen abiertas en Dependabot para
  validación conjunta de `GTM-DEP-007`.
