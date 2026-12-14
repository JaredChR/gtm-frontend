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
};

/**
 * Translates a backend error message using the provided translation function.
 * If no mapping exists, returns the original message.
 */
export function translateApiError(
  message: string,
  t: (key: string) => string
): string {
  const translationKey = backendErrorMap[message];
  if (translationKey) {
    return t(translationKey);
  }
  return message;
}
