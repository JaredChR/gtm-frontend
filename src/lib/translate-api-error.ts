import { ApiClientError } from "./api-client";

/**
 * Maps backend error messages (in Spanish) to translation keys.
 * This allows the frontend to display errors in the user's selected language.
 */
const backendErrorMap: Record<string, string> = {
  "Ya existe un usuario con el email proporcionado.": "authErrorEmailExists",
  "Credenciales inválidas.": "authErrorInvalidCredentials",
  "Datos incorrectos.": "authErrorInvalidCredentials",
  "El usuario no está activo.": "authErrorUserInactive",
  "Token inválido.": "authErrorInvalidToken",
  "El refresh token es inválido.": "authErrorRefreshTokenInvalid",
  "El refresh token ha sido revocado o expirado.": "authErrorRefreshTokenExpired",
  "El usuario está desactivado.": "authErrorUserDeactivated",
  "No se recibió authorization code ni access token.": "authErrorNoAuthCodeOrToken",
  "Estado OAuth inválido o expirado.": "authOAuthStateInvalid",
  "No se pudo completar la autenticación con el proveedor OAuth.": "authOAuthProviderError",
  "No se pudo obtener el perfil del proveedor OAuth.": "authOAuthProviderError",
  "No se pudo obtener el perfil de Google.": "authOAuthProviderError",
  "No se pudo obtener el perfil de GitHub.": "authOAuthProviderError",
  "No se pudo verificar el correo de GitHub.": "authOAuthProviderError",
  "El proveedor no devolvió un correo verificado.": "authOAuthEmailUnverified",
  "GitHub no devolvió un correo verificado.": "authOAuthEmailUnverified",
  "Ya existe una cuenta con ese correo. Inicia sesión con contraseña y vincula el proveedor desde tu perfil.": "authOAuthEmailConflict",
  "El proveedor OAuth no está configurado.": "authOAuthNotConfigured",
  "Se requiere la sesión que inició la vinculación OAuth.": "authOAuthLinkSession",
  "La identidad OAuth ya está vinculada a otra cuenta.": "authOAuthAlreadyLinked",
  "La cuenta ya tiene un vínculo con este proveedor OAuth.": "authOAuthAlreadyLinked",
  "Proveedor OAuth no soportado.": "authProviderNotSupported",
  "Demasiadas solicitudes. Intenta nuevamente más tarde.": "apiErrorRateLimited",
  "No se pudo verificar el captcha.": "apiErrorCaptcha",
  "Error al verificar el captcha.": "apiErrorCaptcha",
  "El token de verificación es requerido.": "apiErrorCaptcha",
  "No se pueden crear recordatorios para tareas cerradas.": "apiErrorReminderClosedTask",
  "La fecha del recordatorio debe ser futura.": "reminderFutureError",
  "La contraseña nueva debe ser diferente de la actual.": "apiErrorPasswordSameAsCurrent",
};

/** Respuesta genérica por estado HTTP cuando el mensaje concreto no se conoce. */
const statusErrorMap: Record<number, string> = {
  403: "apiErrorForbidden",
  404: "apiErrorNotFound",
  409: "apiErrorConflict",
  413: "attachmentTooLarge",
  429: "apiErrorRateLimited",
};

/**
 * Translates a backend error message using the provided translation function.
 * If no mapping exists, returns `t(fallbackKey)` when given; otherwise the
 * original message (kept for callers that still rely on it). Unknown messages
 * can be internal or in the wrong language, so new code should pass a fallback.
 */
export function translateApiError(
  message: string,
  t: (key: string) => string,
  fallbackKey?: string,
): string {
  const translationKey = backendErrorMap[message];
  if (translationKey) {
    return t(translationKey);
  }
  return fallbackKey ? t(fallbackKey) : message;
}

/**
 * Códigos reconocidos cuando la API incluye el campo opcional `codigo`.
 * Tienen prioridad sobre el texto del mensaje, que
 * puede cambiar. Los códigos sin texto propio recurren al estado HTTP.
 */
const codeErrorMap: Record<string, string> = {
  SESSION_INVALID: "apiErrorSessionExpired",
  CSRF_INVALID: "apiErrorCsrf",
  AUTH_INVALID_CREDENTIALS: "authErrorInvalidCredentials",
  EMAIL_ALREADY_EXISTS: "authErrorEmailExists",
  PASSWORD_CURRENT_INCORRECT: "profileViewCurrentPasswordWrong",
  PASSWORD_SAME_AS_CURRENT: "apiErrorPasswordSameAsCurrent",
  PASSWORD_TOO_SHORT: "profileViewPasswordLengthError",
  CAPTCHA_FAILED: "apiErrorCaptcha",
  LABEL_DUPLICATE: "labelsViewNameDuplicate",
  OAUTH_EMAIL_ACCOUNT_EXISTS: "authOAuthEmailConflict",
  OAUTH_IDENTITY_CONFLICT: "authOAuthAlreadyLinked",
  OAUTH_STATE_INVALID: "authOAuthStateInvalid",
  CONCURRENT_MODIFICATION: "apiErrorConflict",
  FILE_TOO_LARGE: "attachmentTooLarge",
  TASK_DAILY_LIMIT_REACHED: "apiErrorTaskDailyLimit",
  LABEL_LIMIT_REACHED: "apiErrorLabelLimit",
  ATTACHMENT_LIMIT_REACHED: "apiErrorAttachmentLimit",
  STORAGE_LIMIT_REACHED: "apiErrorStorageLimit",
  SUBTASK_LIMIT_REACHED: "apiErrorSubtaskLimit",
  REMINDER_LIMIT_REACHED: "apiErrorReminderLimit",
  PAYLOAD_TOO_LARGE: "apiErrorTooLarge",
  RATE_LIMITED: "apiErrorRateLimited",
  RESOURCE_NOT_FOUND: "apiErrorNotFound",
  LABEL_NOT_FOUND: "apiErrorNotFound",
  RESOURCE_ACCESS_DENIED: "apiErrorForbidden",
  ACCESS_DENIED: "apiErrorForbidden",
};

/** Código estable `codigo` de la respuesta de error, si la API lo envía. */
export function apiErrorCode(error: unknown): string | null {
  if (!(error instanceof ApiClientError)) return null;
  const details = error.details;
  if (details && typeof details === "object" && "codigo" in details) {
    const code = (details as { codigo?: unknown }).codigo;
    return typeof code === "string" ? code : null;
  }
  return null;
}

/**
 * Clave de catálogo para un error de la API: por código estable, después por
 * mensaje conocido (API v1 o sin código) y después por estado HTTP. `null`
 * si no hay ninguna específica.
 */
export function apiErrorKey(error: unknown): string | null {
  if (!(error instanceof Error)) return null;
  const code = apiErrorCode(error);
  if (code && Object.hasOwn(codeErrorMap, code)) return codeErrorMap[code];
  if (Object.hasOwn(backendErrorMap, error.message)) return backendErrorMap[error.message];
  return error instanceof ApiClientError ? (statusErrorMap[error.status] ?? null) : null;
}

/** Mensaje visible para cualquier error de una petición, nunca el texto interno. */
export function apiErrorMessage(
  error: unknown,
  t: (key: string) => string,
  fallbackKey: string,
): string {
  return t(apiErrorKey(error) ?? fallbackKey);
}
