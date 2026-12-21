import { ApiClientError } from "@/lib/api-client";
import { apiErrorCode, apiErrorKey } from "@/lib/translate-api-error";

/**
 * Texto de error para la persona usuaria: la traducción del código o del
 * mensaje de la API si es uno conocido o, si no, el texto genérico indicado.
 * Los mensajes internos (p. ej. «Error interno del servidor» o «Failed to
 * fetch») no se muestran porque no son traducibles ni forman parte del contrato.
 */
export function labelErrorText(error: unknown, t: (key: string) => string, fallback: string) {
  const key = apiErrorKey(error);
  return key ? t(key) : fallback;
}

/**
 * Nombre de materia repetido. Con códigos estables solo `LABEL_DUPLICATE`
 * (un 409 por modificación concurrente no lo es); sin código, cualquier 409.
 */
export function isLabelDuplicateError(error: unknown) {
  if (!(error instanceof ApiClientError) || error.status !== 409) return false;
  const code = apiErrorCode(error);
  return code === null || code === "LABEL_DUPLICATE";
}
