# ADR-0002 — Cabeceras de seguridad, CSP y SEO

- Estado: Aceptado
- Fecha: 2026-12-14

## Contexto

`next.config.ts` no definía cabeceras de seguridad ni metadata/SEO, y las rutas
privadas no indicaban `noindex`.

## Decisión

- Generar cabeceras en `buildSecurityHeaders` (probado unitariamente) y
  aplicarlas a todas las rutas desde `next.config.ts`, con `poweredByHeader:
  false`.
- CSP restrictiva por defecto: `default-src 'self'`, `object-src 'none'`,
  `frame-ancestors 'none'`, orígenes explícitos para API, Turnstile y WebSocket
  de desarrollo; sin `unsafe-eval` en producción.
- Añadir `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`,
  `Permissions-Policy`, `Cross-Origin-Opener-Policy` y
  `X-DNS-Prefetch-Control`. En producción (`isDev=false`) se añade
  `Strict-Transport-Security: max-age=31536000`, que el navegador solo aplica
  sobre HTTPS; el proxy inverso debe servir TLS y redirigir HTTP a HTTPS.
- Metadata/OpenGraph/Twitter/viewport con `NEXT_PUBLIC_APP_URL`, `robots.txt`,
  `sitemap.xml` y layout protegido con `robots: noindex, nofollow`.

## Consecuencias

- El script inline mínimo de tema requiere `'unsafe-inline'` en `script-src`;
  una política basada en nonces queda como mejora futura.
- Al cambiar orígenes externos (nuevos proveedores) debe actualizarse la CSP y
  sus pruebas.
