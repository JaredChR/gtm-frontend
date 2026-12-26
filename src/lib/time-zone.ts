/**
 * Zona horaria con la que trabaja la aplicación: la del perfil o, sin sesión,
 * la del dispositivo.
 *
 * La interfaz calcula días y horas con los métodos locales de `Date`. Para que
 * sigan la zona del perfil se usan fechas «de pared»: un `Date` cuyos campos
 * locales (`getHours`, `getDate`…) son los del reloj de esa zona. Solo se
 * convierten en `toWallDate` y `fromWallDate`; no deben enviarse a la API ni
 * compararse con `Date.now()` sin pasar por aquí.
 */

let formatter: Intl.DateTimeFormat | null = null;
let current = "";
const listeners = new Set<() => void>();

export function setAppTimeZone(zone: string | null | undefined) {
  let next: Intl.DateTimeFormat | null = null;
  try {
    // Si coincide con el dispositivo no hace falta convertir nada.
    if (zone && zone !== Intl.DateTimeFormat().resolvedOptions().timeZone) {
      next = new Intl.DateTimeFormat("en-US", {
        timeZone: zone, hourCycle: "h23",
        year: "numeric", month: "numeric", day: "numeric",
        hour: "numeric", minute: "numeric", second: "numeric",
      });
    }
  } catch {
    // Una zona desconocida para el navegador deja la hora del dispositivo.
  }
  const key = next && zone ? zone : "";
  if (key === current) return;
  current = key;
  formatter = next;
  listeners.forEach((notify) => notify());
}

export function subscribeTimeZone(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export const getAppTimeZone = () => current;

/** Campos del reloj de la zona, codificados como si fueran UTC. */
function wallAsUtc(instant: number, zone: Intl.DateTimeFormat) {
  const parts: Record<string, number> = {};
  for (const { type, value } of zone.formatToParts(instant)) parts[type] = Number(value);
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
}

export function toWallDate(instant: Date): Date {
  if (!formatter || Number.isNaN(instant.getTime())) return instant;
  const wall = new Date(wallAsUtc(instant.getTime(), formatter));
  return new Date(
    wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate(),
    wall.getUTCHours(), wall.getUTCMinutes(), wall.getUTCSeconds(), instant.getMilliseconds(),
  );
}

/** Instante cuyo reloj en la zona marca `target` (campos codificados como UTC). */
function instantOfWall(target: number, zone: Intl.DateTimeFormat) {
  // La segunda pasada corrige el desfase cerca de un cambio de horario.
  let instant = target;
  for (let pass = 0; pass < 2; pass += 1) instant += target - wallAsUtc(instant, zone);
  return instant;
}

export function fromWallDate(wall: Date): Date {
  if (!formatter || Number.isNaN(wall.getTime())) return wall;
  const target = Date.UTC(
    wall.getFullYear(), wall.getMonth(), wall.getDate(),
    wall.getHours(), wall.getMinutes(), wall.getSeconds(),
  );
  return new Date(instantOfWall(target, formatter) + wall.getMilliseconds());
}

// Los campos de fecha y hora se convierten como texto, sin pasar por un `Date`
// de pared: ese perdería las horas que se salta el horario del dispositivo.

/** Instante de un valor `YYYY-MM-DDTHH:mm`; `Invalid Date` si no es válido. */
export function wallInputToInstant(value: string): Date {
  if (!formatter) return new Date(value);
  const target = Date.parse(`${value}Z`);
  return new Date(Number.isNaN(target) ? NaN : instantOfWall(target, formatter));
}

/** Valor `YYYY-MM-DDTHH:mm` que marca el reloj de la zona en ese instante. */
export function instantToWallInput(instant: Date): string {
  const time = instant.getTime();
  const wall = formatter ? wallAsUtc(time, formatter) : time - instant.getTimezoneOffset() * 60_000;
  return new Date(wall).toISOString().slice(0, 16);
}

/** Ahora, en el reloj de la zona de la aplicación. */
export const wallNow = () => toWallDate(new Date());
