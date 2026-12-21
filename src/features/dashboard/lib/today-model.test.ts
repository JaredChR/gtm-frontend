import type { Task } from "@/types/task";
import { buildTodayModel, greetingKey, todayRange } from "./today-model";

const base: Omit<Task, "id" | "title" | "dueDate" | "status"> = {
  priority: "MEDIA",
  labels: [],
};

// Fechas construidas en hora local para que la prueba no dependa de la zona.
const local = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).toISOString();
const task = (id: string, dueDate: string | undefined, status: Task["status"] = "PENDIENTE"): Task => ({
  ...base,
  id,
  title: `T${id}`,
  dueDate,
  status,
});

describe("buildTodayModel", () => {
  const now = new Date(2026, 11, 19, 12, 0);

  it("ordena la agenda de hoy por hora y separa completadas", () => {
    const model = buildTodayModel(
      [
        task("1", local(19, 14)),
        task("2", local(19, 8), "COMPLETADA"),
        task("3", local(19, 10)),
        task("4", local(20, 9)),
      ],
      now,
    );
    expect(model.pending.map((t) => t.id)).toEqual(["3", "1"]);
    expect(model.completed.map((t) => t.id)).toEqual(["2"]);
    expect(model.total).toBe(3);
  });

  it("sitúa el marcador «ahora» antes de la primera tarea futura", () => {
    const model = buildTodayModel([task("1", local(19, 10)), task("2", local(19, 14))], now);
    expect(model.nowIndex).toBe(1);
    const allPast = buildTodayModel([task("1", local(19, 9))], now);
    expect(allPast.nowIndex).toBe(1);
  });

  it("agrupa los próximos 7 días a partir de mañana, sin completadas", () => {
    const model = buildTodayModel(
      [
        task("1", local(20, 9)),
        task("2", local(20, 18)),
        task("3", local(22, 9), "COMPLETADA"),
        task("4", local(26, 23, 30)),
        task("5", local(27, 9)),
      ],
      now,
    );
    expect(model.upcoming.map((day) => [day.key, day.tasks.map((t) => t.id)])).toEqual([
      ["2026-12-20", ["1", "2"]],
      ["2026-12-26", ["4"]],
    ]);
  });

  it("cuenta tareas pendientes por día para el calendario", () => {
    const model = buildTodayModel(
      [task("1", local(21, 9)), task("2", local(21, 10)), task("3", local(21, 11), "COMPLETADA")],
      now,
    );
    expect(model.pendingByDay.get("2026-12-21")).toBe(2);
  });
});

describe("greetingKey", () => {
  it("elige el saludo según la hora local", () => {
    expect(greetingKey(new Date(2026, 11, 19, 5, 0))).toBe("todayGreetingMorning");
    expect(greetingKey(new Date(2026, 11, 19, 11, 59))).toBe("todayGreetingMorning");
    expect(greetingKey(new Date(2026, 11, 19, 12, 0))).toBe("todayGreetingAfternoon");
    expect(greetingKey(new Date(2026, 11, 19, 19, 0))).toBe("todayGreetingEvening");
    expect(greetingKey(new Date(2026, 11, 19, 2, 0))).toBe("todayGreetingEvening");
  });
});

describe("todayRange", () => {
  it("cubre la cuadrícula del mes y al menos los próximos 7 días", () => {
    const range = todayRange(new Date(2026, 11, 30, 9));
    expect(range.gridDays).toHaveLength(42);
    expect(new Date(range.hasta).getTime()).toBeGreaterThanOrEqual(
      new Date(2027, 0, 6, 23, 59).getTime(),
    );
  });
});
