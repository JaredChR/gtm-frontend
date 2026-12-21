import { buildDueDate, dateInputValue, moveDueDateToDay } from "./due-date";

describe("buildDueDate", () => {
  it("combina fecha y hora locales en un instante UTC", () => {
    expect(buildDueDate("2026-12-19", "14:30")).toBe(new Date(2026, 11, 19, 14, 30).toISOString().slice(0, 19) + "Z");
  });

  it("sin hora usa el final del día (23:59)", () => {
    expect(buildDueDate("2026-12-19", "")).toBe(new Date(2026, 11, 19, 23, 59).toISOString().slice(0, 19) + "Z");
  });

  it("sin fecha no hay vencimiento", () => {
    expect(buildDueDate("", "10:00")).toBeNull();
  });
});

describe("dateInputValue", () => {
  it("formatea una fecha local para <input type=date>", () => {
    expect(dateInputValue(new Date(2026, 0, 5, 23, 0))).toBe("2026-01-05");
  });
});

describe("moveDueDateToDay", () => {
  it("conserva la hora original y cambia el día", () => {
    const original = new Date(2026, 11, 15, 9, 45).toISOString();
    const moved = moveDueDateToDay(original, new Date(2026, 11, 19, 18, 0));
    expect(new Date(moved).getDate()).toBe(19);
    expect(new Date(moved).getHours()).toBe(9);
    expect(new Date(moved).getMinutes()).toBe(45);
  });
});
