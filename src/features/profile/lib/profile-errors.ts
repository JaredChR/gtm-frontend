import { ApiClientError } from "@/lib/api-client";
import { apiErrorCode, apiErrorKey } from "@/lib/translate-api-error";

/**
 * Texto de error para la persona usuaria: la traducción del código o del
 * mensaje de la API si es uno conocido o, si no, el texto genérico indicado.
 * Los mensajes internos (p. ej. «Error interno del servidor» o «Failed to
 * fetch») no se muestran porque no son traducibles ni forman parte del contrato.
 */
export function profileErrorText(error: unknown, t: (key: string) => string, fallback: string) {
  const key = apiErrorKey(error);
  return key ? t(key) : fallback;
}

type PasswordFieldError = { field: "currentPassword" | "newPassword"; key: string };

/** Errores de `PATCH /usuarios/cambiar-password` que corresponden a un campo. */
const PASSWORD_FIELD_CODES: Record<string, PasswordFieldError> = {
  PASSWORD_CURRENT_INCORRECT: { field: "currentPassword", key: "profileViewCurrentPasswordWrong" },
  PASSWORD_SAME_AS_CURRENT: { field: "newPassword", key: "profileViewPasswordSameError" },
  PASSWORD_TOO_SHORT: { field: "newPassword", key: "profileViewPasswordLengthError" },
};

/** Mismos errores para respuestas sin `codigo` (API v1 o anteriores). */
const PASSWORD_FIELD_MESSAGES: Record<string, PasswordFieldError> = {
  "La contraseña actual es incorrecta.": PASSWORD_FIELD_CODES.PASSWORD_CURRENT_INCORRECT,
  "La contraseña nueva debe ser diferente de la actual.": PASSWORD_FIELD_CODES.PASSWORD_SAME_AS_CURRENT,
  "La contraseña nueva debe tener al menos 8 caracteres.": PASSWORD_FIELD_CODES.PASSWORD_TOO_SHORT,
};

export function passwordFieldError(error: unknown): PasswordFieldError | null {
  if (!(error instanceof ApiClientError) || error.status !== 400) return null;
  const code = apiErrorCode(error);
  if (code) return PASSWORD_FIELD_CODES[code] ?? null;
  return PASSWORD_FIELD_MESSAGES[error.message] ?? null;
}

/**
 * `POST /auth/cuenta/eliminar` responde 401 cuando la contraseña no coincide.
 * Con códigos estables se distingue de una sesión caducada (`SESSION_INVALID`).
 */
export function isWrongPasswordError(error: unknown) {
  if (!(error instanceof ApiClientError) || error.status !== 401) return false;
  const code = apiErrorCode(error);
  return code === null || code === "ACCOUNT_DELETE_WRONG_PASSWORD";
}
