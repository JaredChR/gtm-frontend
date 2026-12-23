import { describe, expect, it } from "vitest";
import {
  fallbackZoneName,
  isValidTimeZone,
  timezoneGroupsFor,
  TIMEZONE_GROUPS,
  zoneClock,
  zoneName,
} from "./timezones";

const t = (key: string) => (key === "profileViewTzMadrid" ? "Madrid" : key);

describe("timezones", () => {
  it("ofrece nombres legibles para las zonas de la lista", () => {
    expect(zoneName("Europe/Madrid", t)).toBe("Madrid");
    expect(zoneName("America/Port_of_Spain", t)).toBe("Port of Spain");
    expect(fallbackZoneName("Asia/Ho_Chi_Minh")).toBe("Ho Chi Minh");
  });

  it("valida identificadores con Intl", () => {
    expect(isValidTimeZone("America/Costa_Rica")).toBe(true);
    expect(isValidTimeZone("Marte/Base")).toBe(false);
    expect(isValidTimeZone(undefined)).toBe(false);
  });

  it("muestra la hora actual de la zona en 24 h", () => {
    const now = new Date("2026-12-20T20:05:00Z");
    expect(zoneClock("America/Costa_Rica", now, "es-CR-u-hc-h23")).toBe("14:05");
    expect(zoneClock("Europe/Madrid", now, "en-US-u-hc-h23")).toBe("21:05");
  });

  it("añade zonas válidas fuera de la lista sin duplicar las conocidas", () => {
    const groups = timezoneGroupsFor(["Asia/Tokyo", "Europe/Madrid", "Asia/Tokyo", "Marte/Base"]);
    const ids = groups.flatMap((group) => group.zones.map((zone) => zone.id));
    expect(ids.filter((id) => id === "Asia/Tokyo")).toHaveLength(1);
    expect(ids.filter((id) => id === "Europe/Madrid")).toHaveLength(1);
    expect(ids).not.toContain("Marte/Base");
    expect(timezoneGroupsFor([undefined])).toBe(TIMEZONE_GROUPS);
  });

  it("todas las zonas de la lista son válidas", () => {
    for (const zone of TIMEZONE_GROUPS.flatMap((group) => group.zones)) {
      expect(isValidTimeZone(zone.id), zone.id).toBe(true);
    }
  });
});
