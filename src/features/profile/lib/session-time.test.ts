import { describe, expect, it } from "vitest";
import { formatRelative, sortSessions } from "./session-time";

const now = new Date("2026-12-20T20:00:00Z");

describe("session-time", () => {
  it("expresa fechas pasadas y futuras en lenguaje llano", () => {
    expect(formatRelative("2026-12-20T17:00:00Z", now, "es-CR")).toBe("hace 3 horas");
    expect(formatRelative("2026-12-20T19:59:30", now, "en-US")).toBe("now");
    expect(formatRelative("2026-12-19T20:00:00Z", now, "es-CR")).toBe("ayer");
    expect(formatRelative("2027-01-19T20:00:00Z", now, "en-US")).toBe("in 30 days");
    expect(formatRelative("no-es-fecha", now, "es-CR")).toBe("");
  });

  it("ordena con la sesión actual primero y luego por recencia", () => {
    const sorted = sortSessions([
      { id: 1, creadaEn: "2026-12-01T10:00:00Z", expiraEn: "2027-01-01T10:00:00Z", actual: false },
      { id: 2, creadaEn: "2026-12-10T10:00:00Z", expiraEn: "2027-01-10T10:00:00Z", actual: true },
      { id: 3, creadaEn: "2026-12-15T10:00:00Z", expiraEn: "2027-01-15T10:00:00Z", actual: false },
    ]);
    expect(sorted.map((session) => session.id)).toEqual([2, 3, 1]);
  });
});
