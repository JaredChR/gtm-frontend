import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generateTypes, normalizeDocument, serialize, SNAPSHOT_FILE, TYPES_FILE } from "./openapi.mjs";

function documento() {
  return {
    openapi: "3.1.0",
    servers: [{ url: "http://localhost:2828" }],
    info: { version: "2.0.0", title: "GTM" },
    paths: {
      "/api/v1/tareas": { get: { responses: { 200: { $ref: "#/components/schemas/SoloV1" } } } },
      "/api/v2/tareas": {
        get: {
          responses: {
            200: {
              content: { "*/*": { schema: { $ref: "#/components/schemas/ApiResponseTareaDto" } } },
            },
          },
        },
      },
    },
    components: {
      securitySchemes: { bearer: { type: "http" } },
      schemas: {
        SoloV1: { type: "object" },
        TareaDto: { type: "object", properties: { etiquetas: { items: { $ref: "#/components/schemas/EtiquetaDto" } } } },
        EtiquetaDto: { type: "object" },
        ApiResponseTareaDto: { type: "object", properties: { data: { $ref: "#/components/schemas/TareaDto" } } },
      },
    },
  };
}

describe("scripts/openapi.mjs", () => {
  it("conserva solo v2 y los esquemas alcanzables, sin servers", () => {
    const normalized = normalizeDocument(documento());

    expect(Object.keys(normalized.paths)).toEqual(["/api/v2/tareas"]);
    expect(Object.keys(normalized.components.schemas)).toEqual([
      "ApiResponseTareaDto",
      "EtiquetaDto",
      "TareaDto",
    ]);
    expect(normalized.components.securitySchemes).toBeDefined();
    expect(normalized).not.toHaveProperty("servers");
  });

  it("es estable: el orden de las claves de origen no cambia el resultado", () => {
    const original = documento();
    const reordenado = { ...original, info: { title: "GTM", version: "2.0.0" } };

    expect(serialize(normalizeDocument(reordenado))).toBe(serialize(normalizeDocument(original)));
  });

  it("falla si una referencia apunta a un esquema inexistente", () => {
    const roto = documento();
    delete roto.components.schemas.EtiquetaDto;

    expect(() => normalizeDocument(roto)).toThrow(/EtiquetaDto/);
  });

  it("los tipos versionados corresponden al snapshot versionado", async () => {
    const actual = readFileSync(TYPES_FILE, "utf8").replace(/\r\n/g, "\n");
    expect(await generateTypes(SNAPSHOT_FILE)).toBe(actual);
  });
});
