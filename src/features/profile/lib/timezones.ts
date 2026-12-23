import { formatDate } from "@/lib/date-time";

/**
 * Zonas horarias que se ofrecen en el perfil, agrupadas por región y con un
 * nombre legible (catálogo `profileViewTz*`). El backend acepta cualquier
 * identificador válido de `java.time.ZoneId`; aquí se muestra una selección
 * pensada para estudiantes y se añaden la zona guardada y la del dispositivo
 * si no forman parte de ella.
 */

export interface TimezoneChoice {
  /** Identificador que se envía a la API, p. ej. `Europe/Madrid`. */
  id: string;
  /** Clave de catálogo del nombre visible; ausente en zonas fuera de la lista. */
  labelKey?: string;
}

export interface TimezoneGroup {
  labelKey: string;
  zones: TimezoneChoice[];
}

export const TIMEZONE_GROUPS: TimezoneGroup[] = [
  {
    labelKey: "profileViewTzGroupLatam",
    zones: [
      { id: "America/Costa_Rica", labelKey: "profileViewTzCostaRica" },
      { id: "America/Mexico_City", labelKey: "profileViewTzMexicoCity" },
      { id: "America/Guatemala", labelKey: "profileViewTzGuatemala" },
      { id: "America/El_Salvador", labelKey: "profileViewTzElSalvador" },
      { id: "America/Tegucigalpa", labelKey: "profileViewTzHonduras" },
      { id: "America/Managua", labelKey: "profileViewTzNicaragua" },
      { id: "America/Panama", labelKey: "profileViewTzPanama" },
      { id: "America/Havana", labelKey: "profileViewTzCuba" },
      { id: "America/Santo_Domingo", labelKey: "profileViewTzDominicanRepublic" },
      { id: "America/Puerto_Rico", labelKey: "profileViewTzPuertoRico" },
      { id: "America/Bogota", labelKey: "profileViewTzColombia" },
      { id: "America/Lima", labelKey: "profileViewTzPeru" },
      { id: "America/Guayaquil", labelKey: "profileViewTzEcuador" },
      { id: "America/Caracas", labelKey: "profileViewTzVenezuela" },
      { id: "America/La_Paz", labelKey: "profileViewTzBolivia" },
      { id: "America/Santiago", labelKey: "profileViewTzChile" },
      { id: "America/Argentina/Buenos_Aires", labelKey: "profileViewTzArgentina" },
      { id: "America/Montevideo", labelKey: "profileViewTzUruguay" },
      { id: "America/Asuncion", labelKey: "profileViewTzParaguay" },
      { id: "America/Sao_Paulo", labelKey: "profileViewTzBrazil" },
    ],
  },
  {
    labelKey: "profileViewTzGroupNorthAmerica",
    zones: [
      { id: "America/New_York", labelKey: "profileViewTzNewYork" },
      { id: "America/Chicago", labelKey: "profileViewTzChicago" },
      { id: "America/Denver", labelKey: "profileViewTzDenver" },
      { id: "America/Los_Angeles", labelKey: "profileViewTzLosAngeles" },
      { id: "America/Toronto", labelKey: "profileViewTzToronto" },
    ],
  },
  {
    labelKey: "profileViewTzGroupEurope",
    zones: [
      { id: "Europe/Madrid", labelKey: "profileViewTzMadrid" },
      { id: "Europe/London", labelKey: "profileViewTzLondon" },
      { id: "Europe/Lisbon", labelKey: "profileViewTzLisbon" },
      { id: "Europe/Paris", labelKey: "profileViewTzParis" },
      { id: "Europe/Berlin", labelKey: "profileViewTzBerlin" },
      { id: "Europe/Rome", labelKey: "profileViewTzRome" },
    ],
  },
  {
    labelKey: "profileViewTzGroupOther",
    zones: [{ id: "UTC", labelKey: "profileViewTzUniversal" }],
  },
];

const KNOWN_ZONES = new Map(
  TIMEZONE_GROUPS.flatMap((group) => group.zones.map((zone) => [zone.id, zone] as const)),
);

/** Zona por defecto cuando ni el perfil ni el navegador aportan una válida. */
export const DEFAULT_TIMEZONE = "America/Costa_Rica";

export function isValidTimeZone(id: string | null | undefined): id is string {
  if (!id) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: id });
    return true;
  } catch {
    return false;
  }
}

/** Zona configurada en el sistema del navegador, si es válida. */
export function deviceTimeZone(): string | undefined {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimeZone(zone) ? zone : undefined;
  } catch {
    return undefined;
  }
}

/** Nombre legible para zonas fuera de la lista: `America/Port_of_Spain` → «Port of Spain». */
export function fallbackZoneName(id: string): string {
  const last = id.split("/").pop() ?? id;
  return last.replace(/_/g, " ");
}

/** Nombre visible de una zona, traducido si está en la lista curada. */
export function zoneName(id: string, t: (key: string) => string): string {
  const known = KNOWN_ZONES.get(id);
  return known?.labelKey ? t(known.labelKey) : fallbackZoneName(id);
}

/** Hora actual en la zona indicada (`14:05`), con el reloj que indique el locale. */
export function zoneClock(id: string, now: Date, locale: string): string {
  if (!isValidTimeZone(id)) return "";
  return formatDate(now, locale, { timeZone: id, hour: "2-digit", minute: "2-digit" });
}

/**
 * Grupos que se muestran en el selector. Añade al grupo «Otras zonas» las
 * zonas válidas que no estén en la lista (la guardada y la del dispositivo)
 * para que el valor actual siempre sea seleccionable.
 */
export function timezoneGroupsFor(extraZones: Array<string | null | undefined>): TimezoneGroup[] {
  const extras = [...new Set(extraZones)]
    .filter(isValidTimeZone)
    .filter((id) => !KNOWN_ZONES.has(id))
    .map((id) => ({ id }));
  if (extras.length === 0) return TIMEZONE_GROUPS;
  return TIMEZONE_GROUPS.map((group) =>
    group.labelKey === "profileViewTzGroupOther"
      ? { ...group, zones: [...extras, ...group.zones] }
      : group,
  );
}
