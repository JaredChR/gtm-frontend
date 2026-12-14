import { describe, expect, it } from "vitest";
import {
  formatLocalDate,
  formatLocalTime,
  localDateTimeInputToUtc,
  localDayBoundsUtc,
  parseUtcDateTime,
  utcToLocalDateTimeInput,
} from "./date-time";

describe("política temporal UTC del cliente", () => {
  it("interpreta Z, offsets y naive como instantes correctos", () => {
    const utc = parseUtcDateTime("2026-12-20T10:00:00Z");
    const offset = parseUtcDateTime("2026-12-20T04:00:00-06:00");
    const naive = parseUtcDateTime("2026-12-20T10:00:00");
    expect(utc?.getTime()).toBe(Date.parse("2026-12-20T10:00:00Z"));
    expect(offset?.getTime()).toBe(utc?.getTime());
    expect(naive?.getTime()).toBe(utc?.getTime());
    expect(parseUtcDateTime(null)).toBeNull();
    expect(parseUtcDateTime("no-es-fecha")).toBeNull();
  });

  it("convierte un input local a UTC y de vuelta sin perder hora local", () => {
    const local = "2026-12-20T09:30";
    const utc = localDateTimeInputToUtc(local);
    expect(utc).toMatch(/^2026-12-20T\d{2}:\d{2}:00Z$/);
    expect(parseUtcDateTime(utc)?.getTime()).toBe(new Date(local).getTime());
    expect(utcToLocalDateTimeInput(utc)).toBe(local);
    expect(localDateTimeInputToUtc("")).toBeNull();
  });

  it("calcula límites del día local como instantes UTC", () => {
    const start = localDayBoundsUtc("2026-12-15");
    const end = localDayBoundsUtc("2026-12-15", true);
    expect(new Date(start).getFullYear()).toBe(2026);
    expect(new Date(start).getMonth()).toBe(11);
    expect(new Date(start).getDate()).toBe(15);
    expect(new Date(start).getHours()).toBe(0);
    expect(new Date(start).getMinutes()).toBe(0);
    expect(new Date(end).getHours()).toBe(23);
    expect(new Date(end).getMinutes()).toBe(59);
    expect(start).toMatch(/Z$/);
    expect(end).toMatch(/Z$/);

    const date = new Date(2026, 11, 15);
    expect(localDayBoundsUtc(date)).toBe(start);
    expect(localDayBoundsUtc(date, true)).toBe(end);
  });

  it("formatea fechas UTC en la zona local y admite locale", () => {
    const value = "2026-12-20T10:00:00Z";
    expect(formatLocalDate(value, "es-CR")).not.toBe("");
    expect(formatLocalTime(value, "en-US")).toMatch(/^\d{2}:\d{2}$/);
    expect(formatLocalDate("inválida", "es-CR")).toBe("");
  });
});
