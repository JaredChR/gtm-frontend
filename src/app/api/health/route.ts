import { NextResponse } from "next/server";

/**
 * Healthcheck del contenedor Next.js; no expone configuración ni datos.
 */
export function GET() {
  return NextResponse.json({ status: "ok" });
}
