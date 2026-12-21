import { describe, expect, it } from "vitest";
import type { Task } from "@/types/task";
import { addDays, formatDateKey, monthGrid, parseDateKey } from "./calendar-dates";
import {
  capitalizeFirst,
  createCalendarState,
  goToToday,
  indexTasksByDay,
  keyboardTarget,
  periodTitle,
  selectDay,
  shiftPeriod,
  switchMode,
  visibleDays,
} from "./calendar-model";

const today = new Date(2026, 11, 20, 9, 30); // domingo 20 de diciembre de 2026
const keys = (days: Date[]) => days.map(formatDateKey);

const task = (id: string, due: Date | null, status: Task["status"] = "PENDIENTE"): Task => ({
  id,
  title: `Tarea ${id}`,
  dueDate: due ? due.toISOString() : undefined,
  status,
  priority: "MEDIA",
});

describe("estado del calendario", () => {
  it("empieza en el mes actual con hoy seleccionado", () => {
    const state = createCalendarState(today);
    expect(state).toEqual({ mode: "month", anchor: "2026-12-01", selected: "2026-12-20" });
    const days = visibleDays(state);
    expect(days).toHaveLength(42);
    expect(formatDateKey(days[0])).toBe("2026-11-30");
  });

  it("al cambiar de mes selecciona el día 1, o hoy si es el mes actual", () => {
    const next = shiftPeriod(createCalendarState(today), 1, today);
    expect(next).toMatchObject({ anchor: "2027-01-01", selected: "2027-01-01" });
    expect(shiftPeriod(next, -1, today)).toMatchObject({ anchor: "2026-12-01", selected: "2026-12-20" });
  });

  it("la vista semanal muestra lunes a domingo y avanza conservando el día de la semana", () => {
    const week = switchMode(createCalendarState(today), "week");
    expect(week.anchor).toBe("2026-12-14");
    expect(keys(visibleDays(week))).toEqual([
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
    ]);
    expect(shiftPeriod(week, 1, today)).toMatchObject({ anchor: "2026-12-21", selected: "2026-12-27" });
    // Volver a «Mes» muestra el mes del día elegido.
    expect(switchMode(shiftPeriod(week, 1, today), "month").anchor).toBe("2026-12-01");
  });

  it("seleccionar un día visible de otro mes no cambia la cuadrícula; uno fuera de ella sí", () => {
    const state = createCalendarState(today);
    expect(selectDay(state, "2027-01-02")).toEqual({ ...state, selected: "2027-01-02" });
    expect(selectDay(state, "2027-01-15")).toEqual({ mode: "month", anchor: "2027-01-01", selected: "2027-01-15" });
  });

  it("«Hoy» vuelve al periodo actual en la vista activa", () => {
    const far = selectDay(switchMode(createCalendarState(today), "week"), "2027-03-10");
    expect(goToToday(far, today)).toEqual({ mode: "week", anchor: "2026-12-14", selected: "2026-12-20" });
  });
});

describe("cambios de año y horario de verano", () => {
  it("una semana que cruza el año avanza y se titula con ambos años", () => {
    const week = switchMode(createCalendarState(new Date(2026, 11, 30)), "week");
    expect(week.anchor).toBe("2026-12-28");
    expect(keys(visibleDays(week)).at(-1)).toBe("2027-01-03");
    expect(shiftPeriod(week, 1, today)).toMatchObject({ anchor: "2027-01-04", selected: "2027-01-06" });
    expect(periodTitle(week, "es-CR")).toMatch(/^28 de dic de 2026\s–\s3 de ene de 2027$/);
    expect(periodTitle(week, "en-US")).toMatch(/^Dec 28, 2026\s–\sJan 3, 2027$/);
  });

  it("enero hacia atrás vuelve a diciembre del año anterior", () => {
    const january = createCalendarState(new Date(2027, 0, 15));
    expect(shiftPeriod(january, -1, today)).toMatchObject({ anchor: "2026-12-01", selected: "2026-12-20" });
    expect(keyboardTarget("2027-01-01", "ArrowLeft")).toBe("2026-12-31");
  });

  // Semanas con cambio de hora en EE. UU. y en Chile (allí ocurre a medianoche:
  // ese día empieza a la 01:00). Solo ejercitan el cambio si la zona del proceso
  // lo tiene: `$env:TZ='America/Santiago'; pnpm exec vitest run src/features/calendar`.
  it.each([
    ["2027-03-08", "2027-03-14"],
    ["2027-11-01", "2027-11-07"],
    ["2027-08-30", "2027-09-05"],
  ])("la semana %s → %s tiene 7 días distintos aunque cambie la hora", (monday, sunday) => {
    const week = createCalendarState(parseDateKey(monday), "week");
    const days = keys(visibleDays(week));
    expect(days[0]).toBe(monday);
    expect(days[6]).toBe(sunday);
    expect(new Set(days).size).toBe(7);
    expect(shiftPeriod(week, 1, parseDateKey(monday)).anchor).toBe(formatDateKey(addDays(parseDateKey(monday), 7)));
    expect(keys(monthGrid(parseDateKey(monday)))).toHaveLength(42);
    expect(new Set(keys(monthGrid(parseDateKey(monday)))).size).toBe(42);
  });
});

describe("navegación con teclado en la cuadrícula", () => {
  it.each([
    ["ArrowRight", "2026-12-21"],
    ["ArrowLeft", "2026-12-19"],
    ["ArrowDown", "2026-12-27"],
    ["ArrowUp", "2026-12-13"],
    ["Home", "2026-12-14"],
    ["End", "2026-12-20"],
    ["PageDown", "2027-01-20"],
    ["PageUp", "2026-11-20"],
  ])("%s mueve la selección a %s", (key, expected) => {
    expect(keyboardTarget("2026-12-20", key)).toBe(expected);
  });

  it("al cambiar de mes ajusta el día al último disponible", () => {
    expect(keyboardTarget("2027-01-31", "PageDown")).toBe("2027-02-28");
  });

  it("ignora otras teclas", () => {
    expect(keyboardTarget("2026-12-20", "Enter")).toBeNull();
  });
});

describe("tareas por día", () => {
  it("agrupa por día local, ordena por hora y omite canceladas y sin fecha", () => {
    const index = indexTasksByDay([
      task("tarde", new Date(2026, 11, 20, 18, 0)),
      task("cancelada", new Date(2026, 11, 20, 8, 0), "CANCELADA"),
      task("manana", new Date(2026, 11, 20, 7, 15), "COMPLETADA"),
      task("sin-fecha", null),
      task("lunes", new Date(2026, 11, 21, 10, 0)),
    ]);
    expect(index.get("2026-12-20")?.map((item) => item.id)).toEqual(["manana", "tarde"]);
    expect(index.get("2026-12-21")?.map((item) => item.id)).toEqual(["lunes"]);
    expect([...index.keys()]).toHaveLength(2);
  });
});

describe("títulos del periodo", () => {
  it("capitaliza solo la primera letra del mes", () => {
    expect(periodTitle(createCalendarState(today), "es-CR")).toBe("Diciembre de 2026");
    expect(periodTitle(createCalendarState(today), "en-US")).toBe("December 2026");
  });

  it("muestra el rango de la semana", () => {
    const week = switchMode(createCalendarState(today), "week");
    expect(periodTitle(week, "es-CR")).toMatch(/^14\s–\s20 de dic de 2026$/);
    expect(periodTitle(week, "en-US")).toMatch(/^Dec 14\s–\s20, 2026$/);
  });

  it("capitalizeFirst respeta el resto del texto", () => {
    expect(capitalizeFirst("domingo, 20 de diciembre", "es-CR")).toBe("Domingo, 20 de diciembre");
    expect(capitalizeFirst("", "es-CR")).toBe("");
  });
});
