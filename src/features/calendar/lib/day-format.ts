/**
 * Nombre completo de un día local («domingo, 20 de diciembre»). El año se
 * añade cuando el día no es del año en curso.
 */
export function longDayLabel(day: Date, locale: string, currentYear: number): string {
  const withYear = day.getFullYear() !== currentYear;
  // Se llama hasta 42 veces por render de la cuadrícula: se reutiliza el formateador.
  const cacheKey = `${locale}|${withYear}`;
  let format = longDayFormats.get(cacheKey);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      ...(withYear ? { year: "numeric" } : {}),
    });
    longDayFormats.set(cacheKey, format);
  }
  return format.format(day);
}

const longDayFormats = new Map<string, Intl.DateTimeFormat>();

/** Texto de recuento con singular y plural («1 tarea», «3 tareas»). */
export function countLabel(
  count: number,
  keys: { one: string; many: string; none?: string },
  t: (key: string) => string,
  tf: (key: string, values: Record<string, string | number>) => string,
): string {
  if (count === 0 && keys.none) return t(keys.none);
  return count === 1 ? t(keys.one) : tf(keys.many, { count });
}
