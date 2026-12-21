# Evidencia visual de GTM (`GTM-DOC-001`)

- Fecha: 2026-12-21 (regenerada con la identidad «Agenda de estudio»)
- Alcance: capturas y video del recorrido real de la aplicación sobre la demo
  local integrada (frontend Next.js + API Spring Boot + MySQL 8.4 + Mailpit).
- Datos: **exclusivamente sintéticos**; la pila efímera y sus volúmenes se
  eliminan al terminar la captura. No se usaron cuentas, credenciales ni datos
  reales de usuarios.
- Estado: evidencia local generada; no publicada en el portafolio ni en
  metadatos de GitHub (fuera de alcance: `GTM-DOC-003`/`GTM-DOC-004`).

## Capturas

Todas las capturas de escritorio usan viewport 1280×720 (tema claro si no se
indica lo contrario) y locale `es-CR` con zona horaria `America/Costa_Rica`.

| Archivo | Contenido |
|---|---|
| [`screenshots/01-landing.png`](screenshots/01-landing.png) | Portada pública de GTM |
| [`screenshots/02-dashboard-claro.png`](screenshots/02-dashboard-claro.png) | Inicio «Hoy»: saludo, captura rápida, agenda del día, mini calendario y próximos 7 días |
| [`screenshots/03-dashboard-oscuro.png`](screenshots/03-dashboard-oscuro.png) | Inicio «Hoy» en tema oscuro |
| [`screenshots/04-tareas.png`](screenshots/04-tareas.png) | Listado de tareas con búsqueda, filtros y estados |
| [`screenshots/05-detalle-tarea.png`](screenshots/05-detalle-tarea.png) | Detalle de tarea con etiquetas, subtareas, recordatorio y adjunto privado (`fullPage`) |
| [`screenshots/06-calendario-semana.png`](screenshots/06-calendario-semana.png) | Vista semanal del calendario con vencimientos |
| [`screenshots/07-etiquetas.png`](screenshots/07-etiquetas.png) | Materias y etiquetas con color |
| [`screenshots/08-movil-dashboard.png`](screenshots/08-movil-dashboard.png) | Inicio «Hoy» en viewport móvil de 390 CSS px (escala 2×) |
| [`screenshots/09-movil-tareas.png`](screenshots/09-movil-tareas.png) | Listado de tareas en viewport móvil de 390 CSS px (escala 2×) |

### Vista previa

![Portada](screenshots/01-landing.png)

![Dashboard claro](screenshots/02-dashboard-claro.png)

![Dashboard oscuro](screenshots/03-dashboard-oscuro.png)

![Detalle de tarea](screenshots/05-detalle-tarea.png)

![Calendario semanal](screenshots/06-calendario-semana.png)

## Video de demostración

[`demo.webm`](demo.webm) muestra el recorrido: portada, inicio de sesión,
inicio «Hoy» en tema claro y oscuro, listado y detalle de una tarea,
calendario semanal y etiquetas. Se graba con Playwright Chromium sobre la
misma pila sintética.

## Datos sintéticos utilizados

El script crea un usuario temporal con nombre visible `Estudiante Demo` y
correo `demo-estudiante-<timestamp>@example.com`, tres etiquetas (`Cálculo`,
`Programación`, `Universidad`), seis tareas con fechas relativas al día actual
(en hora de Costa Rica), subtareas, un recordatorio pendiente y un adjunto de
texto sintético. La pila usa el overlay `e2e/docker-compose.e2e.yml` solo para
desactivar Turnstile, límites de autenticación y recordatorios durante la
captura local; no representa la configuración productiva. La base y los
volúmenes temporales se eliminan al finalizar.

## Reproducción

Requisitos: Node.js 24 LTS, pnpm, Docker, Chromium de Playwright
(`pnpm exec playwright install chromium`) y el repositorio hermano
`../gtm-api` actualizado.

```powershell
pnpm capture:evidence
```

- Variables opcionales de puertos (por defecto `3100`, `2829`, `3308`, `8026`):
  `EVIDENCE_FRONTEND_PORT`, `EVIDENCE_API_PORT`, `EVIDENCE_MYSQL_PORT`,
  `EVIDENCE_MAILPIT_PORT`.
- El script `scripts/capture-evidence.mjs` levanta un proyecto Compose
  temporal, siembra los datos por la API v2, captura las imágenes en
  `docs/presentation/screenshots/` y el video `docs/presentation/demo.webm`,
  y elimina sus contenedores y volúmenes propios al finalizar.
- Las fechas de las tareas son relativas al día de ejecución; pequeñas
  diferencias de renderizado dependen de la versión de Chromium y fuentes del
  sistema.

## Relación con otras evidencias

- Arquitectura, diagramas de componentes, modelo entidad-relación y secuencias:
  [`docs/architecture/overview.md`](../architecture/overview.md).
- Baseline de rendimiento reproducible:
  [`docs/testing/performance-baseline.md`](../testing/performance-baseline.md).
- Validación de release y bloqueos pendientes:
  [`docs/operations/release-validation.md`](../operations/release-validation.md).
- La captura y el video no sustituyen la verificación manual de accesibilidad
  (`GTM-QA-006`) ni la aprobación de release (`GTM-QA-008`).
