import { catalogs, format, messages } from "./index";

describe("catálogos de idioma", () => {
  it("cada módulo define las mismas claves en español e inglés", () => {
    for (const catalog of catalogs) {
      const es = Object.keys(catalog.es).sort();
      const en = Object.keys(catalog.en).sort();
      expect(en.filter((key) => !es.includes(key)), "faltan en ES").toEqual([]);
      expect(es.filter((key) => !en.includes(key)), "faltan en EN").toEqual([]);
    }
  });

  it("ningún módulo redefine claves de otro módulo", () => {
    const seen = new Map<string, number>();
    const duplicated: string[] = [];
    catalogs.forEach((catalog, index) => {
      for (const key of Object.keys(catalog.es)) {
        if (seen.has(key)) duplicated.push(key);
        seen.set(key, index);
      }
    });
    expect(duplicated).toEqual([]);
  });

  it("no contiene textos vacíos", () => {
    for (const lang of ["es", "en"] as const) {
      const empty = Object.entries(messages[lang]).filter(([, value]) => !value.trim());
      expect(empty.map(([key]) => key)).toEqual([]);
    }
  });

  it("sustituye marcadores y conserva los desconocidos", () => {
    expect(format("Hola, {name} ({n})", { name: "Sofía", n: 3 })).toBe("Hola, Sofía (3)");
    expect(format("{missing}", {})).toBe("{missing}");
  });
});
