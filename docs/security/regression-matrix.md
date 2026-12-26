# Matriz de regresión de seguridad cliente (`GTM-QA-007`)

- Fecha: 2026-12-15
- Alcance: sesión web v2, CSRF, redirecciones, cabeceras/CSP, almacenamiento y
  manejo de errores en el frontend.

## Matriz de riesgos y evidencia

| Riesgo | Control implementado | Pruebas |
|---|---|---|
| Tokens accesibles a JavaScript (`localStorage`/`sessionStorage`/`document.cookie`) | La sesión usa cookies `HttpOnly` del backend; solo `XSRF-TOKEN` es legible para CSRF | `auth.spec.ts`, `security.spec.ts`, `api-client.test.ts`, `auth-provider.test.tsx` |
| Escrituras sin CSRF o con token caducado | Cliente inyecta `X-XSRF-TOKEN`, solicita/renueva token y reintenta una vez ante `403` | `api-client.test.ts`, `auth.spec.ts` |
| Reutilización/expiración de refresh | Refresh single-flight y limpieza de sesión ante fallo; revocación de sesiones desde perfil | `api-client.test.ts`, `auth.spec.ts`, `profile-service.test.ts` |
| Redirección abierta tras login/registro | `resolvePostLoginRedirect` solo acepta rutas internas y descarta `//`, `\` y controles | `login-form.test.tsx`, `register-form.test.tsx`, `auth.spec.ts` |
| Carrera de restauración inicial de sesión | `AuthProvider` no sobrescribe una sesión iniciada durante la carga inicial | `auth-provider.test.tsx` |
| XSS/clickjacking/inyección de recursos | CSP, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, COOP, sin `X-Powered-By` | `security-headers.test.ts`, `security.spec.ts` |
| Indexación de rutas privadas | `noindex, nofollow` en layout protegido y `SessionGuard`; autorización efectiva en backend | `security.spec.ts`, `session-guard.tsx` |
| Errores que filtran detalles internos | Cliente muestra mensajes traducidos/genéricos; no incluye stack ni rutas | `login-form.test.tsx`, `register-form.test.tsx`, `task-service.test.ts` |
| Fechas/zonas y datos de usuario | Serialización UTC explícita y presentación local sin almacenar identidad en storage | `date-time.test.ts`, E2E `tasks.spec.ts` |
| Accesibilidad como superficie de seguridad (phishing/confusión) | Enlace de salto, foco visible, errores asociados y reflow 320 px | `a11y.spec.ts`, `docs/testing/accessibility-audit.md` |

## Pruebas E2E de regresión

- `e2e/security.spec.ts`: cabeceras de seguridad en público/privado, ausencia de
  `X-Powered-By`, `noindex` en dashboard, `gtm_session`/`gtm_refresh` no
  legibles desde `document.cookie` y storage sin tokens.
- `e2e/auth.spec.ts`: redirección de rutas protegidas, cookies `HttpOnly`/
  `SameSite=Lax`, error de credenciales, revocación de sesión y preferencias.

## Riesgos residuales

- La cookie `Secure` debe activarse (`COOKIE_SECURE=true`) detrás de HTTPS real
  en despliegue; la demo local usa HTTP en `127.0.0.1`.
- CSP mantiene `unsafe-inline` para el script de inicialización de tema y
  estilos; una política con nonces queda como endurecimiento futuro.
- No se ejecutó auditoría de penetración ni revisión manual con lector de
  pantalla/dispositivo real en este cambio.
- La protección de rama/checks remotos y escaneo de dependencias/secretos en CI
  requieren configuración externa autorizada.
