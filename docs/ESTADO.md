# Estado del proyecto

Última revisión: 2027-01-01, sobre `main` en `f2c1ef9` (#109). Cambio en curso:
actualización de dependencias (rama `fix/dependencias-2027-01`, PR sin abrir).

## Arquitectura

- Next.js 16 (App Router), React 19, TypeScript estricto y Tailwind CSS 4, con
  organización por funcionalidad. TanStack Query para el estado remoto.
- Consume la API v2 de `gtm-api`; los tipos salen de su OpenAPI (ADR-0005).
- Sesión con cookies `HttpOnly` y CSRF (ADR-0001).

## Versión

- `1.0.0`, emparejada con `gtm-api` 2.0.0. Sin despliegue público.

## Dependencias

- `pnpm audit` sin vulnerabilidades conocidas en la fecha de revisión.
- `pnpm-workspace.yaml` ya no necesita `overrides`.
- `openapi-typescript` 7.13.0 está marcado como obsoleto por sus autores: su
  línea no recibirá más arreglos.

## Pendientes

- Decidir las versiones mayores: TypeScript, ESLint (la línea 9 ya no tiene
  soporte), `@types/node` y `lucide-react`.
- Buscar reemplazo para `openapi-typescript`.
