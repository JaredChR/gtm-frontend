import { describe, expect, it } from "vitest";
import type { Task } from "@/types/task";
import {
  LABEL_PALETTE,
  countPendingByLabel,
  findPaletteColor,
  isSameLabelName,
  pickDefaultColor,
} from "./label-palette";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const task = (id: string, labelIds: string[]): Task => ({
  id,
  title: `Tarea ${id}`,
  status: "PENDIENTE",
  priority: "MEDIA",
  labels: labelIds.map((labelId) => ({ id: labelId, name: labelId, color: "#000000" })),
});

describe("paleta de materias", () => {
  it("ofrece ocho colores con contraste 3:1 sobre la superficie clara y la oscura", () => {
    expect(LABEL_PALETTE).toHaveLength(8);
    for (const { hex } of LABEL_PALETTE) {
      expect(contrast(hex, "#FFFFFF"), hex).toBeGreaterThanOrEqual(3);
      expect(contrast(hex, "#1C262A"), hex).toBeGreaterThanOrEqual(3);
    }
  });

  it("reconoce colores de la paleta sin distinguir mayúsculas", () => {
    expect(findPaletteColor(LABEL_PALETTE[2].hex.toLowerCase())?.key).toBe(LABEL_PALETTE[2].key);
    expect(findPaletteColor("#24547A")).toBeUndefined();
  });

  it("propone el primer color que aún no usa ninguna materia", () => {
    expect(pickDefaultColor([])).toBe(LABEL_PALETTE[0].hex);
    expect(pickDefaultColor([LABEL_PALETTE[0].hex.toLowerCase(), LABEL_PALETTE[1].hex])).toBe(
      LABEL_PALETTE[2].hex,
    );
    expect(pickDefaultColor(LABEL_PALETTE.map((c) => c.hex))).toBe(LABEL_PALETTE[0].hex);
  });

  it("compara nombres sin distinguir mayúsculas ni espacios de los extremos", () => {
    expect(isSameLabelName(" cálculo ", "Cálculo")).toBe(true);
    expect(isSameLabelName("Calculo", "Cálculo")).toBe(false);
  });

  it("cuenta tareas pendientes por materia", () => {
    const counts = countPendingByLabel([task("1", ["a"]), task("2", ["a", "b"]), task("3", [])]);
    expect(counts.get("a")).toBe(2);
    expect(counts.get("b")).toBe(1);
    expect(counts.get("c")).toBeUndefined();
  });
});
