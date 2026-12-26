# Despliegue productivo de referencia (`GTM-INFRA-008`)

- Fecha: 2026-12-15
- Estado: **guía y configuración de referencia preparadas**, sin proveedor
  contratado, sin dominio/TLS real y sin despliegue público. El despliegue
  corresponde a `GTM-INFRA-009` y requiere autorización.
- Runbook coordinado del backend y Compose de referencia:
  `gtm-api/docs/operations/production-runbook.md` y
  `gtm-api/docker-compose.prod.yml`.

## 1. Imagen inmutable y variables de build

Next.js incorpora las variables `NEXT_PUBLIC_*` en tiempo de compilación. La
imagen de producción debe construirse con los valores reales del dominio, no
reutilizar una imagen de demo y publicarse por digest en el registro
autorizado.

```powershell
docker build `
  --build-arg NEXT_PUBLIC_API_BASE_URL=https://gtm.example.com/api/v2 `
  --build-arg NEXT_PUBLIC_APP_URL=https://gtm.example.com `
  --build-arg NEXT_PUBLIC_APP_ENV=production `
  --build-arg NEXT_PUBLIC_TURNSTILE_SITE_KEY=<site-key-real> `
  --build-arg NEXT_PUBLIC_GOOGLE_CLIENT_ID=<opcional> `
  --build-arg NEXT_PUBLIC_GITHUB_CLIENT_ID=<opcional> `
  -t <registro>/gtm-frontend:<version> .
```

- `NEXT_PUBLIC_APP_ENV=production` hace que `src/lib/env.ts` rechace la site key
  de prueba de Turnstile; usar la clave pública real de Cloudflare.
- Solo se pasan valores públicos; ningún secreto en `NEXT_PUBLIC_*` ni en la
  imagen. `.env.local` está excluido por `.dockerignore`.
- La imagen usa salida `standalone`, usuario no root y healthcheck en
  `/api/health`. Anotar el digest resultante para el Compose productivo.

## 2. Mismo origen, proxy inverso y HTTPS

El backend y el frontend se publican bajo el mismo dominio con un proxy
inverso TLS en el host:

| Ruta pública | Destino | Notas |
|---|---|---|
| `https://<dominio>/api/health` | Frontend `127.0.0.1:3000` | Healthcheck propio del contenedor |
| `https://<dominio>/api/v2/*` | API `127.0.0.1:2828` | Conservar la ruta `/api/v2/...` |
| `https://<dominio>/*` | Frontend `127.0.0.1:3000` | Aplicación Next.js |

- No enviar `/api/health` a la API; ese path pertenece al frontend.
- El proxy termina TLS, redirige HTTP a HTTPS y reenvía `Host`,
  `X-Forwarded-For`, `X-Forwarded-Proto` y `X-Forwarded-Host`; el backend activa
  `server.forward-headers-strategy=native` en el perfil `prod`. El proxy
  descarta `Forwarded` del cliente. Solo el proxy puede acceder a la API.
- `buildSecurityHeaders` emite en producción `Strict-Transport-Security:
  max-age=31536000`, además de CSP con `upgrade-insecure-requests` y
  `frame-ancestors 'none'`. El navegador solo aplica HSTS sobre HTTPS.
- Cookies de sesión: `Secure`, `HttpOnly` y `SameSite=Lax` (backend
  `COOKIE_SECURE=true`). El cliente usa `credentials: "include"` y
  `X-XSRF-TOKEN`; no se guardan tokens en almacenamiento del navegador.
- No exponer `/swagger` ni `/v3/api-docs` públicamente sin decisión expresa.

Ejemplo de Caddy en el host (adaptar dominio; no se distribuye imagen nueva):

```caddyfile
gtm.example.com {
    encode zstd gzip
    request_header -Forwarded
    handle /api/v2/* {
        reverse_proxy 127.0.0.1:2828
    }
    handle {
        reverse_proxy 127.0.0.1:3000
    }
    header {
        >Strict-Transport-Security "max-age=31536000; includeSubDomains"
    }
}
```

## 3. Recursos, logs y operación

- El Compose de referencia del backend (`gtm-api/docker-compose.prod.yml`)
  incluye frontend y API con puertos solo en loopback, límites iniciales de
  CPU/memoria (`frontend` 0.5 CPU/512 MB; ajustar con mediciones reales) y
  rotación `json-file` `max-size=10m`, `max-file=5`.
- La aplicación escribe logs a stdout; no debe registrar correos, títulos de
  tareas, tokens ni secretos. El proxy debe rotar sus propios logs y no
  registrar cookies ni cabeceras de autorización.
- Monitorización mínima: healthcheck `/api/health`, comprobación HTTPS externa
  del mismo endpoint, errores 5xx del proxy y espacio en disco. La monitorización
  gestionada queda pendiente del proveedor futuro.
- No modificar `next.config.ts` en tiempo de ejecución para cambiar orígenes:
  los orígenes de CSP/API se derivan de `NEXT_PUBLIC_API_BASE_URL` en build. Un
  cambio de dominio exige reconstruir y publicar una nueva imagen por digest.

## 4. Verificación tras desplegar (cuando se autorice)

1. Confirmar que la imagen desplegada coincide con el digest registrado y que
   `NEXT_PUBLIC_APP_ENV=production`.
2. Comprobar `https://<dominio>/api/health` (`200`) y que `/actuator/health` no
   es público.
3. Revisar cabeceras: CSP, `X-Content-Type-Options`, `X-Frame-Options`,
   `Referrer-Policy`, `Permissions-Policy` y `Strict-Transport-Security`.
4. Probar login, navegación protegida, escritura con CSRF, refresh, logout y
   carga/descarga de adjunto; verificar cookies `Secure`/`HttpOnly`/`SameSite`.
5. Verificar en backend la versión Flyway aplicada (V10) y el correo de
   recuperación por SMTP real; OAuth y Turnstile solo si están configurados.
6. Revisar `docker compose ps`, logs sin PII y ausencia de secretos en la
   imagen y variables inspeccionables.

Esta lista no se ha ejecutado contra un entorno público porque no existe
proveedor ni autorización de despliegue.

## 5. Rollback

1. Registrar el digest actual y el anterior antes de cambiar.
2. Ante un fallo, volver al digest anterior de la imagen del frontend (y de la
   API si el cambio fue coordinado) sin tocar datos ni migraciones.
3. Verificar `/api/health`, login y flujo principal; si el incidente involucra
   datos, seguir el procedimiento de restauración del backend con autorización.
4. Documentar el incidente y la causa. Los cambios de `NEXT_PUBLIC_*` requieren
   una imagen nueva, no basta reiniciar el contenedor.

## 6. Pendientes antes de producción (`GTM-INFRA-009`)

- Proveedor, dominio, DNS, certificados TLS y registro de imágenes.
- Secretos y servicios reales (SMTP, Turnstile, OAuth opcional) definidos por el
  propietario; política de retención de logs/respaldos.
- Monitorización/alertas y medición de carga real que valide los límites.
- Cierre de bloqueos de release (`GTM-QA-006` manual y
  `GTM-QA-008`) y autorización expresa de despliegue.
