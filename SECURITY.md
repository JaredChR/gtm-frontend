# Política de seguridad - GTM Frontend

## Reporte responsable

No publiques vulnerabilidades ni credenciales en issues, pull requests o
discusiones. Contacta de forma privada al mantenedor en
`https://github.com/JaredChR` indicando versión, impacto y pasos mínimos de
reproducción sin incluir datos de usuarios ni secretos reales.

Si encuentras una credencial o token expuesto, no lo reutilices ni lo
redistribuyas: indica únicamente el tipo de secreto, el archivo o endpoint
afectado y el alcance estimado.

## Versiones soportadas

La línea activa es `main` en la rama de desarrollo vigente. Las versiones
históricas no reciben parches de seguridad.

## Prácticas del proyecto

- La sesión vive en cookies `HttpOnly` emitidas por `gtm-api`; el cliente
  nunca guarda tokens en `localStorage` o `sessionStorage`.
- Las escrituras envían el token CSRF (`XSRF-TOKEN`/`X-XSRF-TOKEN`) y las
  peticiones usan `credentials: "include"`.
- Solo variables `NEXT_PUBLIC_*` públicas se incorporan al bundle; los
  secretos viven en el backend. `.env.local` está excluido de Git y Docker.
- `next.config.ts` aplica cabeceras de seguridad y CSP; las rutas privadas
  llevan `noindex`. El proxy de UX basado en cookie no sustituye la
  autorización del backend.
- Turnstile usa la site key pública; la validación real ocurre en el backend.
- Las pruebas E2E verifican cookies, CSRF, aislamiento entre cuentas y
  cabeceras de seguridad.

## Alcance

Aplica al cliente web GTM (Next.js, cabeceras, CSP, manejo de sesión y
renderizado). Las vulnerabilidades del backend, sesiones o almacenamiento de
datos deben reportarse también al repositorio
[`gtm-api`](https://github.com/JaredChR/gtm-api).

Consulta el plan maestro (`H:/GTM/gtm-production-readiness-master-plan.md`) para
los controles y riesgos residuales.
