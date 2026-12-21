import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PATH_PREFIXES = [
  "/dashboard",
  "/tareas",
  "/calendario",
  "/etiquetas",
  "/perfil",
  "/admin",
];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * Redirección de UX basada en la presencia de la cookie HttpOnly.
 * No valida el JWT ni sustituye la autorización del backend.
 */
export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = Boolean(request.cookies.get("gtm_session")?.value);

  if (isProtectedPath(pathname) && !hasSessionCookie) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // La API puede haber rechazado una cookie que todavía existe en el navegador.
  const returningToLogin = pathname === "/auth/login" && request.nextUrl.searchParams.has("redirect");
  if (hasSessionCookie && !returningToLogin && (pathname === "/auth/login" || pathname === "/auth/registro")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|_next).*)",
  ],
};
