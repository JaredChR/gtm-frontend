import { ApiClientError } from "@/lib/api-client";
import { isLabelDuplicateError, labelErrorText } from "./label-errors";

const t = (key: string) => `[${key}]`;
const withCode = (codigo: string, status: number, message = "texto variable") =>
  new ApiClientError(message, status, { success: false, message, codigo });

describe("label-errors", () => {
  it("solo trata como nombre repetido el conflicto de etiqueta duplicada", () => {
    expect(isLabelDuplicateError(withCode("LABEL_DUPLICATE", 409))).toBe(true);
    expect(isLabelDuplicateError(withCode("CONCURRENT_MODIFICATION", 409))).toBe(false);
    expect(isLabelDuplicateError(new ApiClientError("Ya existe una etiqueta con el nombre: Física", 409))).toBe(true);
    expect(isLabelDuplicateError(new ApiClientError("Error", 400))).toBe(false);
  });

  it("explica un conflicto concurrente y oculta los errores internos", () => {
    expect(labelErrorText(withCode("CONCURRENT_MODIFICATION", 409), t, "genérico")).toBe("[apiErrorConflict]");
    expect(labelErrorText(withCode("INTERNAL_ERROR", 500), t, "genérico")).toBe("genérico");
  });
});
