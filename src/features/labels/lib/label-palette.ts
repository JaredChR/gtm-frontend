import type { Task } from "@/types/task";

export interface PaletteColor {
  /** Clave de idioma con el nombre accesible del color. */
  key: string;
  hex: string;
}

/**
 * Colores predefinidos para materias. Todos tienen luminancia media: al menos
 * 3:1 sobre `surface` en tema claro (#FFFFFF) y oscuro (#1C262A), de modo que
 * el punto se distingue en ambos temas (WCAG 1.4.11). La materia siempre se
 * muestra con su nombre: el color no es la única señal.
 */
export const LABEL_PALETTE: readonly PaletteColor[] = [
  { key: "labelsViewColorBlue", hex: "#3C7FC4" },
  { key: "labelsViewColorTeal", hex: "#1F8A7A" },
  { key: "labelsViewColorGreen", hex: "#3F8A3A" },
  { key: "labelsViewColorOchre", hex: "#A87A0E" },
  { key: "labelsViewColorOrange", hex: "#D0602A" },
  { key: "labelsViewColorRed", hex: "#D0434F" },
  { key: "labelsViewColorPurple", hex: "#8F5BD0" },
  { key: "labelsViewColorPink", hex: "#C04D96" },
];

export const COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;
export const LABEL_NAME_MAX = 60;

export function findPaletteColor(hex: string) {
  const normalized = hex.toUpperCase();
  return LABEL_PALETTE.find((color) => color.hex === normalized);
}

/** Primer color de la paleta que no usa ninguna materia (o el primero si todos están en uso). */
export function pickDefaultColor(usedColors: string[]) {
  const used = new Set(usedColors.map((color) => color.toUpperCase()));
  return (LABEL_PALETTE.find((color) => !used.has(color.hex)) ?? LABEL_PALETTE[0]).hex;
}

/** Igualdad de nombres sin distinguir mayúsculas; los acentos sí cuentan. */
export function isSameLabelName(a: string, b: string) {
  return a.trim().localeCompare(b.trim(), undefined, { sensitivity: "accent" }) === 0;
}

/** Número de tareas por materia (las tareas recibidas ya vienen filtradas por estado). */
export function countPendingByLabel(tasks: Task[]) {
  const counts = new Map<string, number>();
  for (const task of tasks) {
    for (const label of task.labels ?? []) counts.set(label.id, (counts.get(label.id) ?? 0) + 1);
  }
  return counts;
}
