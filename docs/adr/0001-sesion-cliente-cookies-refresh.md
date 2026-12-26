# ADR-0001 — Cliente HTTP con cookies, CSRF y refresh automático

- Estado: Aceptado
- Fecha: 2026-12-14

## Contexto

El cliente anterior guardaba tokens en almacenamiento web. La API v2 usa
cookies `HttpOnly` y CSRF, por lo que el SPA debe adaptarse sin exponer tokens a
JavaScript.

## Decisión

- Centralizar las peticiones en `src/lib/api-client.ts` con
  `credentials: "include"`.
- Leer `XSRF-TOKEN` (o solicitarlo en `/auth/csrf`) y enviar `X-XSRF-TOKEN` en
  métodos no seguros; reintentar una vez tras 403 por rotación de token.
- Ante 401 en GET, llamar una sola vez a `/auth/refresh` (single-flight) y
  reintentar la petición; nunca adjuntar cabecera `Authorization`.
- Descargar binarios con `apiDownload` manteniendo cookies y reintento de
  sesión.
- Eliminar `auth-tokens.ts` y cualquier uso de `localStorage`/`sessionStorage`
  para identidad. (Actualizado el 2026-12-26: se retiró el proxy de Next.js que
  redirigía según la cookie; `SessionGuard` consulta y renueva la sesión.)

## Consecuencias

- Las pruebas del cliente validan cookies, CSRF, refresh y descarga binaria.
- La autorización y expiración reales las decide el backend.
