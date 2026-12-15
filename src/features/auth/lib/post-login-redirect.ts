const DEFAULT_POST_LOGIN_PATH = "/dashboard";

/**
 * Resuelve el destino interno tras autenticar. Descarta URLs absolutas,
 * protocol-relative y cualquier valor que no sea una ruta interna.
 */
export function resolvePostLoginRedirect(search: string): string {
  const redirect = new URLSearchParams(search).get("redirect");
  if (
    !redirect ||
    !redirect.startsWith("/") ||
    redirect.startsWith("//") ||
    redirect.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(redirect)
  ) {
    return DEFAULT_POST_LOGIN_PATH;
  }
  return redirect;
}
