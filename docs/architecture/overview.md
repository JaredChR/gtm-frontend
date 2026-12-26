# Arquitectura de GTM Frontend (`GTM-OSS-004`)

- Fecha: 2026-12-15
- Alcance: componentes, rutas, flujo de datos y secuencias críticas del
  cliente web.
- Fuentes de verdad: `src/app`, `src/features`, `src/lib`, `src/providers`,
  `next.config.ts` y los ADR de `docs/adr/`.

## 1. Contexto

GTM se compone de dos repositorios independientes: `gtm-frontend` (Next.js
App Router) y `gtm-api` (Spring Boot). El frontend consume la API v2 con
cookies `HttpOnly`, CSRF y CORS restringido a orígenes permitidos. En la demo
local el frontend se sirve en `http://localhost:3000` y la API en
`http://localhost:2828/api/v2`; en producción se recomienda un proxy inverso
con TLS que publique ambos bajo el mismo origen.

```mermaid
flowchart LR
    B[Navegador]
    F[Next.js App Router]
    C[Componentes y features]
    Q[TanStack Query]
    H[api-client cookies CSRF refresh]
    P[SessionGuard redireccion UX]
    A[gtm-api /api/v2]
    D[(MySQL 8.4)]
    H2[GET /api/health propio]

    B --> F
    F --> P
    F --> C
    C --> Q
    Q --> H
    H -->|credentials include y X-XSRF-TOKEN| A
    A --> D
    B --> H2
```

- El frontend no accede a MySQL ni conoce secretos del backend.
- `SessionGuard` solo decide qué pantalla mostrar tras consultar la sesión; la
  autorización efectiva (identidad, rol y propiedad) siempre reside en la API.
- Las variables `NEXT_PUBLIC_*` se incorporan en tiempo de build; los client
  ID de OAuth y la site key de Turnstile son públicos.

## 2. Componentes internos

```mermaid
flowchart TD
    APP[src/app App Router] --> PUB[ Rutas publicas: landing auth terminos]
    APP --> PROT[Rutas protegidas: dashboard tareas calendario etiquetas perfil admin]
    APP --> HEALTH[Route Handler /api/health]
    PROT --> PROV[Providers: Auth Query Theme Language]
    PUB --> PROV
    PROV --> FEAT[Features: auth tasks labels subtasks calendar reminders attachments profile admin dashboard]
    FEAT --> SHARED[Shared UI y layout accesible]
    FEAT --> LIBS[lib: api-client env security-headers date-time]
    LIBS --> API[gtm-api]
    NEXT[next.config.ts: standalone cabeceras CSP headers] --> APP
```

- **`src/app`:** rutas App Router, layouts y metadatos. El grupo `(public)`
  contiene autenticación, callback OAuth y términos; `(protected)` contiene
  dashboard, tareas, calendario, etiquetas, perfil y salud admin.
- **`src/providers`:** `AuthProvider` mantiene el usuario y estado de sesión
  en memoria; `QueryProvider` configura TanStack Query; `ThemeProvider` y
  `LanguageProvider` gestionan tema claro/oscuro e idioma ES/EN; los textos
  viven en catálogos por dominio en `src/i18n` (con prueba de paridad ES/EN).
- **`src/features/app-shell`:** estructura de la zona privada (barra lateral,
  barra superior con búsqueda, navegación inferior móvil y diálogo de creación
  rápida). Sistema visual en `docs/design/system.md` (ADR-0004).
- **`src/features`:** cada funcionalidad agrupa componentes, contenedores y
  adaptadores/servicios que usan el cliente HTTP compartido.
- **`src/lib/api-client.ts`:** construye URLs desde `env.ts`, añade
  `credentials: "include"`, adjunta CSRF en métodos no seguros, reintenta una
  vez solicitando CSRF nuevo ante 403 y renueva sesión con una única promesa
  compartida ante 401 en lecturas.
- **`src/lib/security-headers.ts` + `next.config.ts`:** cabeceras de
  seguridad, CSP y `noindex` para rutas privadas (ADR-0002).
- **`SessionGuard` y `AccountEntry`:** redirección de UX desde las rutas
  privadas al acceso, y al revés. No hay redirección en el servidor: la cookie
  `gtm_session` desaparece a los 15 minutos y mirarla expulsaba a quien aún
  podía renovar la sesión.
- **`/api/health`:** endpoint propio del contenedor para healthcheck; no
  consulta sesión ni datos de usuario.

## 3. Rutas principales

| Ruta | Acceso | Propósito |
|---|---|---|
| `/` | Pública | Vista previa automática de la agenda semanal con datos de ejemplo locales, funciones y enlaces al proyecto |
| `/auth/login`, `/auth/registro`, `/auth/recuperar-contrasena`, `/auth/restablecer` | Pública | Autenticación, registro con Turnstile y recuperación |
| `/auth/callback/[provider]` | Pública | Callback OAuth v2 con state y PKCE |
| `/terminos` | Pública | Términos de uso |
| `/dashboard` | Protegida | «Hoy»: captura rápida, vencidas, agenda del día, próximos 7 días, mes, recordatorios y resumen |
| `/tareas`, `/tareas/[id]` | Protegida | Listado, filtros (`?q=` búsqueda, `?etiqueta=` materia), detalle, edición y adjuntos |
| `/calendario` | Protegida | Vista mensual/semanal y agenda local |
| `/etiquetas` | Protegida | CRUD de etiquetas |
| `/perfil` | Protegida | Perfil, contraseña, sesiones y eliminación de cuenta |
| `/admin/health` | Protegida (ADMIN real en backend) | Salud sanitizada del backend |

## 4. Secuencia: sesión, CSRF y renovación

```mermaid
sequenceDiagram
    participant U as Usuario
    participant UI as Componentes y AuthProvider
    participant C as api-client
    participant A as API /api/v2
    participant N as Navegador cookies

    U->>UI: Envía login
    UI->>C: POST /auth/login
    C->>A: fetch credentials include
    A-->>N: Set-Cookie gtm_session gtm_refresh HttpOnly + XSRF-TOKEN
    A-->>UI: Usuario autenticado
    UI->>C: GET /tareas
    C->>A: Cookies de sesión
    A-->>C: 200 datos
    UI->>C: POST /tareas
    C->>C: Lee XSRF-TOKEN o GET /auth/csrf
    C->>A: Cookie + X-XSRF-TOKEN
    A-->>C: 201 recurso creado
    C->>A: GET /tareas con sesión expirada
    A-->>C: 401
    C->>C: tryRefreshOnce compartido entre peticiones
    C->>A: POST /auth/refresh con CSRF
    A-->>N: Rota cookies de sesión y refresh
    C->>A: Reintenta GET /tareas
    A-->>C: 200 datos
```

- Los tokens nunca se guardan en `localStorage` ni `sessionStorage`; solo se
  lee la cookie no `HttpOnly` `XSRF-TOKEN` para el encabezado CSRF.
- Si el backend responde 403 en una escritura, el cliente solicita un CSRF
  nuevo y reintenta una vez.
- Al cerrar sesión o cambiar de cuenta se limpian cachés de consulta y token
  CSRF en memoria (`clearCsrfToken`).
- El callback OAuth v2 envía `code` y `state` al backend, que valida PKCE,
  binding de navegador y correo verificado; el frontend no canjea tokens.

## 5. Secuencia: conversión de fechas y calendario

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Formulario o calendario
    participant T as lib/date-time
    participant C as api-client
    participant A as API /api/v2

    U->>F: Selecciona fecha local datetime-local
    F->>T: Convierte de zona local a instante UTC
    T-->>F: ISO-8601 con sufijo Z
    F->>C: Envía fechaVencimiento o programadoPara
    C->>A: Solicitud con UTC
    A-->>C: Respuesta ISO-8601 UTC con Z
    C-->>T: Presenta en zona local del navegador
    T-->>U: Fecha comprensible en su zona
```

- El calendario calcula los límites del día local y los envía como instantes
  UTC; las tareas se agrupan por día local (ADR-0003).
- La API acepta `Z`, offset explícito o valores naive legados interpretados
  como UTC; el cliente nuevo siempre envía `Z`.

## 6. Despliegue y operación

| Entorno | Frontend | API | Notas |
|---|---|---|---|
| Local / demo | `http://localhost:3000` | `http://localhost:2828` | Compose demo con frontend standalone; puertos ligados a loopback |
| Producción futura | Proxy inverso TLS | Mismo origen bajo `/api` | `NEXT_PUBLIC_*` en build, cookies `Secure`, sin secretos en el bundle |

La imagen Docker usa salida `standalone`, usuario no root y healthcheck en
`/api/health`. `pnpm test:e2e:stack` y `pnpm test:perf:stack` levantan una
pila efímera con el repositorio hermano. La guía productiva de referencia (no
desplegada) está en `docs/operations/production-deployment.md`; el
procedimiento de release y los bloqueos conocidos están en
`docs/operations/release-validation.md`.

## 7. Decisiones de arquitectura

- [ADR-0001 - Cliente HTTP con cookies, CSRF y refresh automático](../adr/0001-sesion-cliente-cookies-refresh.md)
- [ADR-0002 - Cabeceras de seguridad, CSP y SEO](../adr/0002-cabeceras-seguridad-seo.md)
- [ADR-0003 - Fechas UTC en el cliente y presentación local](../adr/0003-fechas-utc-cliente.md)
- Contrato de API v2: `gtm-api/docs/api/v2-contract.md` en el repositorio hermano.
