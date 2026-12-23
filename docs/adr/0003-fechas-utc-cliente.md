# ADR-0003 — Fechas UTC en el cliente y presentación local

- Estado: Aceptado
- Fecha: 2026-12-14

## Contexto

La API v2 adopta una política temporal global UTC (`GTM-DB-004`, ADR-0007 del
backend). El frontend usaba `datetime-local` sin offset, mostraba cadenas ISO
recortadas y agrupaba el calendario por fecha UTC, lo que desalineaba
vencimientos al cambiar la zona horaria del navegador.

## Decisión

- Centralizar la conversión en `src/lib/date-time.ts`:
  - `parseUtcDateTime` interpreta `Z`, offsets y valores naive legados como UTC.
  - `localDateTimeInputToUtc` convierte un `datetime-local` local a ISO UTC con
    `Z`; `utcToLocalDateTimeInput` hace la inversa para editar.
  - `formatLocalDateTime/formatLocalDate/formatLocalTime` presentan en la zona
    local del navegador y el locale activo.
  - `localDayBoundsUtc` calcula los límites del día local como instantes UTC
    para `desde`/`hasta` del calendario y la agenda de hoy.
- Las tareas se agrupan por día local (`indexTasksByDay` en `calendar-model.ts`; `groupTasksByDue` en el listado), no por prefijo de
  cadena UTC.
- Los servicios envían/reciben fechas ISO-8601 UTC; el backend normaliza y
  serializa con `Z`.

## Consecuencias

- Los tests de fechas son independientes de la zona horaria del entorno y se
  han ejecutado también con `TZ=Asia/Tokyo` y `TZ=America/Costa_Rica`.
- Las fechas históricas ambiguas sin offset se interpretan como UTC por
  compatibilidad; ver ADR-0007 del backend.

## Actualización (2026-12-23): zona del perfil

«Hora local» pasa a ser la de la zona horaria del perfil, no la del
dispositivo, para que reloj, agenda, calendario y entregas coincidan con el
tope diario que la API calcula en esa zona. `src/lib/time-zone.ts` convierte
los instantes a fechas «de pared» y de vuelta; la API sigue recibiendo UTC.
Sin sesión se usa la zona del dispositivo, que también es la inicial de las
cuentas nuevas.
