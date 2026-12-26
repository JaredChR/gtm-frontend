import { afterEach, describe, expect, it } from "vitest";
import { formatLocalTime, isSkippedLocalTime, localDateTimeInputToUtc, localDayBoundsUtc, utcToLocalDateTimeInput } from "./date-time";
import { setAppTimeZone } from "./time-zone";

afterEach(() => setAppTimeZone(null));

describe("zona horaria del perfil", () => {
  it.each([
    ["Asia/Tokyo", "2026-12-23T08:53", "2026-12-22T15:00:00Z"],
    ["America/Costa_Rica", "2026-12-22T17:53", "2026-12-22T06:00:00Z"],
    ["Asia/Kolkata", "2026-12-23T05:23", "2026-12-22T18:30:00Z"],
    ["UTC", "2026-12-22T23:53", "2026-12-22T00:00:00Z"],
  ])("en %s lee, escribe y delimita el día con su reloj", (zone, wall, dayStart) => {
    setAppTimeZone(zone);
    const instant = "2026-12-22T23:53:00Z";
    expect(utcToLocalDateTimeInput(instant)).toBe(wall);
    expect(localDateTimeInputToUtc(wall)).toBe(instant);
    expect(formatLocalTime(instant, "es-CR-u-hc-h23")).toBe(wall.slice(11));
    expect(localDayBoundsUtc(wall)).toBe(dayStart);
  });

  it("respeta el horario de verano de la zona", () => {
    setAppTimeZone("Europe/Madrid");
    expect(localDateTimeInputToUtc("2027-01-10T09:00")).toBe("2027-01-10T08:00:00Z");
    expect(localDateTimeInputToUtc("2027-07-10T09:00")).toBe("2027-07-10T07:00:00Z");
  });

  it("conserva la hora aunque no exista en la zona del dispositivo", () => {
    // En Madrid el reloj salta de las 02:00 a las 03:00; en Costa Rica no. Solo
    // detecta una regresión si el proceso corre en esa zona (TZ=Europe/Madrid).
    setAppTimeZone("America/Costa_Rica");
    expect(localDateTimeInputToUtc("2027-03-28T02:30")).toBe("2027-03-28T08:30:00Z");
    expect(utcToLocalDateTimeInput("2027-03-28T08:30:00Z")).toBe("2027-03-28T02:30");
  });

  it("distingue una hora que el cambio de horario se salta", () => {
    setAppTimeZone("Europe/Madrid");
    expect(isSkippedLocalTime("2027-03-28T02:30")).toBe(true);
    expect(isSkippedLocalTime("2027-03-28T03:30")).toBe(false);
    expect(isSkippedLocalTime("2027-10-31T02:30")).toBe(false);
    expect(isSkippedLocalTime("")).toBe(false);
  });

  it("ignora una zona desconocida", () => {
    setAppTimeZone("Marte/Olympus");
    expect(localDateTimeInputToUtc("2026-12-22T10:00")).toBe(new Date("2026-12-22T10:00").toISOString().replace(".000", ""));
  });
});
