import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import {
  addMonths,
  formatDateKey,
  groupTasksByDate,
  monthGrid,
  startOfWeek,
  toApiDateTime,
} from "./calendar-dates";
import { calendarService } from "./calendar-service";

vi.mock("@/lib/api-client", () => ({
  apiClient: vi.fn(),
}));

const apiClientMock = vi.mocked(apiClient);

describe("calendarService", () => {
  beforeEach(() => {
    apiClientMock.mockReset();
  });

  it("consulta el rango de calendario con fechas ISO locales", async () => {
    apiClientMock.mockResolvedValue([
      {
        id: 1,
        titulo: "Examen",
        prioridad: "ALTA",
        estado: "PENDIENTE",
        fechaVencimiento: "2026-12-20T10:00:00",
      },
    ]);

    const tasks = await calendarService.listRange("2026-12-01T00:00:00", "2026-12-31T23:59:59");

    expect(apiClientMock).toHaveBeenCalledWith(
      "/tareas/calendario?desde=2026-12-01T00%3A00%3A00&hasta=2026-12-31T23%3A59%3A59",
    );
    expect(tasks[0].title).toBe("Examen");
  });

  it("consulta próximos vencimientos", async () => {
    apiClientMock.mockResolvedValue([]);
    await calendarService.listUpcoming(7);
    expect(apiClientMock).toHaveBeenCalledWith("/tareas/proximas-vencer?dias=7");
  });
});

describe("calendar-dates", () => {
  it("inicia la semana en lunes y genera una cuadrícula de 6 semanas", () => {
    const date = new Date(2026, 11, 15); // martes 15 de diciembre de 2026
    const start = startOfWeek(date);
    expect(formatDateKey(start)).toBe("2026-12-14");
    const grid = monthGrid(date);
    expect(grid).toHaveLength(42);
    expect(formatDateKey(grid[0])).toBe("2026-11-30");
    expect(formatDateKey(grid[41])).toBe("2027-01-10");
  });

  it("avanza meses y formatea fechas locales sin desfase UTC", () => {
    const date = new Date(2026, 11, 15);
    expect(formatDateKey(addMonths(date, 1))).toBe("2027-01-01");
    expect(toApiDateTime("2026-12-15")).toBe("2026-12-15T00:00:00");
    expect(toApiDateTime(date, true)).toBe("2026-12-15T23:59:59");
  });

  it("agrupa tareas por día de vencimiento", () => {
    const grouped = groupTasksByDate([
      { dueDate: "2026-12-15T10:00:00", title: "A" },
      { dueDate: "2026-12-15T18:00:00", title: "B" },
      { dueDate: "2026-12-16T08:00:00", title: "C" },
      { title: "Sin fecha" },
    ]);
    expect(grouped.get("2026-12-15")).toHaveLength(2);
    expect(grouped.get("2026-12-16")).toHaveLength(1);
  });
});
