# Baseline de rendimiento (`GTM-QA-005`)

- Fecha de ejecución: 2026-12-15
- Script reproducible: `pnpm test:perf:stack` (`scripts/perf-baseline.mjs`)
- Entorno local: win32 10.0.26300 (x64); CPU AMD Ryzen 7 5700G with Radeon Graphics         ; RAM 31.9 GB; disco 224 GB totales
- Versiones: Docker 29.9.2; MySQL 8.4.13; Node v24.22.1; Playwright Chromium
- Backend: Java (`java -version`): openjdk version "21.0.13.1" 2026-11-17 LTS | OpenJDK Runtime Environment Temurin-21.0.13.1+2 (build 21.0.13.1+2-LTS) | OpenJDK 64-Bit Server VM Temurin-21.0.13.1+2 (build 21.0.13.1+2-LTS, mixed mode, sharing)
- Frontend: build standalone Next.js servido por el contenedor; zona horaria `America/Costa_Rica`
- Pool JDBC por defecto: `DB_POOL_MAX_SIZE=10`, `DB_POOL_MIN_IDLE=2`; overlay de pruebas desactiva Turnstile, rate limit y planificador de recordatorios.
- Los valores son una línea base local en Docker sobre el mismo host, no una medición de producción.

## Fixtures sintéticos

| Entidad | Cantidad |
|---|---:|
| Usuarios `perf-%@example.com` | 100 |
| Tareas (100 por usuario) | 10000 |
| Etiquetas | 500 |
| Relaciones tarea-etiqueta | 10000 |
| Subtareas | 6666 |
| Recordatorios | 2000 |
| Adjuntos del usuario benchmark | 3 (1 KB, 256 KB, 1024 KB) |

Distribución: prioridades rotan BAJA/MEDIA/ALTA; estados incluyen PENDIENTE, COMPLETADA y CANCELADA; vencimientos entre -50 y +49 días; etiquetas en tareas pares; subtareas cada 3 tareas; recordatorios cada 5 tareas. El usuario benchmark tiene también los adjuntos privados subidos por API.

## Endpoints (10 solicitudes concurrentes, 200 por operación)

| Operación | Éxito | Errores | p50 (ms) | p95 (ms) | p99 (ms) | Media (ms) | Objetivo p95 | Estado |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `GET /api/v2/tareas?page=0&size=20` | 200 | 0 | 29.9 | 44.8 | 58.9 | 31.4 | < 300 ms | cumple |
| `GET /api/v2/tareas/{id}` | 200 | 0 | 22.2 | 35.6 | 44.3 | 23.6 | < 250 ms | cumple |
| `POST /api/v2/tareas` | 200 | 0 | 32.8 | 52.4 | 59.7 | 34.9 | < 500 ms | cumple |

Tasa de error inesperado: listado 0.00 %, detalle 0.00 %, escritura 0.00 % (objetivo < 1 %).

## Consultas SQL de datos por solicitud (general log de MySQL)

| Operación | Estado HTTP | Sentencias DML/SELECT de datos |
|---|---:|---:|
| GET /api/v2/tareas?page=0&size=20 | 200 | 3 |
| GET /api/v2/tareas?page=0&size=100 | 200 | 4 |
| GET /api/v2/tareas/1 | 200 | 2 |
| POST /api/v2/tareas | 201 | 2 |

Se excluyen `SET`, `COMMIT`, `autocommit` y metadatos del cliente MySQL. El listado con `size=20` ejecutó 3 sentencias de datos y con `size=100` ejecutó 4: la carga de etiquetas en lotes (`@BatchSize(100)` en `Tarea.etiquetas`, `GTM-QA-005`) eliminó el N+1 que antes hacía crecer las consultas con el tamaño de página (28 y 108 sentencias totales en la medición previa).

## Web Vitals (mediana de 3 cargas, Chromium headless local)

| Ruta | TTFB (ms) | FCP (ms) | LCP (ms) | CLS | DOMContentLoaded (ms) | Load (ms) | Mayor evento de interacción (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | 14.7 | 188 | 188 | 0 | 81.3 | 179 | 0 |
| `/auth/login` | 7.2 | 124 | 124 | 0 | 69.6 | 124.4 | 0 |
| `/dashboard` | 8.2 | 136 | 136 | 0.071 | 75.4 | 133.8 | 0 |
| `/tareas` | 7.4 | 148 | 148 | 0.159 | 71.2 | 157.4 | 64 |

Objetivos Core Web Vitals de referencia: LCP ≤ 2500 ms, CLS ≤ 0.1 e INP ≤ 200 ms. El último campo es un proxy de INP basado en la mayor duración de evento observada durante una interacción simple; no sustituye una medición de campo con usuarios reales.
Hallazgo: `CLS` en `/tareas` supera 0.1 por el cambio de estado de carga a listado; queda como insumo para `GTM-FE-016`.


## Adjuntos (excluidos de los objetivos ordinarios)

- 1 KB: subida 47.9 ms
- 256 KB: subida 28.6 ms
- 1024 KB: subida 38 ms

## Reproducción y limitaciones

```powershell
$env:PERF_FRONTEND_PORT = "3200" # opcional si 3000 está ocupado
pnpm test:perf:stack
```

- Requiere Docker, pnpm, el repositorio hermano `../gtm-api` y Chromium de Playwright.
- El script crea un proyecto Compose efímero `gtm-perf-<pid>`, carga los fixtures, mide y elimina contenedores/volúmenes propios.
- Las cifras locales sirven para comparar antes/después de optimizaciones; para SLAs reales debe repetirse en hardware representativo y con usuarios reales (percentil 75 de campo).
