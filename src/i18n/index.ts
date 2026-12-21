import { apiErrors } from "./api-errors";
import { calendarView } from "./calendar-view";
import { landing } from "./landing";
import { labelsView } from "./labels-view";
import { legacy } from "./legacy";
import { profileView } from "./profile-view";
import { shell } from "./shell";
import { tasks } from "./tasks";
import { today } from "./today";
import type { Catalog, Language, Messages } from "./types";

export type { Catalog, Language, Messages } from "./types";

/** Módulos por dominio; los posteriores no deben redefinir claves anteriores. */
export const catalogs: Catalog[] = [legacy, shell, tasks, today, landing, calendarView, labelsView, profileView, apiErrors];

function merge(lang: Language): Messages {
  return Object.assign({}, ...catalogs.map((catalog) => catalog[lang]));
}

export const messages: Record<Language, Messages> = {
  es: merge("es"),
  en: merge("en"),
};

/** Sustituye marcadores `{nombre}` por valores. */
export function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
