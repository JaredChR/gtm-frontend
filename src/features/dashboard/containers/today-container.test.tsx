import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { NewTaskProvider } from "@/features/app-shell/containers/new-task-provider";
import { setAppTimeZone } from "@/lib/time-zone";
import { ApiClientError } from "@/lib/api-client";
import { renderWithProviders } from "@/test/test-utils";
import type { Task } from "@/types/task";
import { TodayContainer } from "./today-container";

const mocks = vi.hoisted(() => ({
  listRange: vi.fn(),
  listPage: vi.fn(),
  getStats: vi.fn(),
  update: vi.fn(),
  create: vi.fn(),
  reminders: vi.fn(),
  labels: vi.fn(),
}));

vi.mock("@/features/calendar/lib/calendar-service", () => ({
  calendarService: { listRange: mocks.listRange },
}));
vi.mock("@/features/tasks/lib/task-service", () => ({
  taskService: { listPage: mocks.listPage, getStats: mocks.getStats, update: mocks.update, create: mocks.create },
}));
vi.mock("@/features/reminders/lib/reminder-service", () => ({
  reminderService: { listAll: mocks.reminders, markRead: vi.fn(), remove: vi.fn() },
}));
vi.mock("@/features/labels/lib/label-service", () => ({
  labelService: { list: mocks.labels },
}));
vi.mock("@/features/auth/lib/auth-service", () => ({
  authService: {
    getSession: vi.fn().mockResolvedValue({ id: "1", email: "s@example.com", displayName: "Sofía Ramírez" }),
    logout: vi.fn(),
  },
}));

const at = (day: number, hour: number) => new Date(2026, 11, day, hour, 0).toISOString();
const task = (id: string, title: string, dueDate: string, status: Task["status"] = "PENDIENTE"): Task => ({
  id,
  title,
  dueDate,
  status,
  priority: "MEDIA",
  labels: [],
});

function renderToday() {
  return renderWithProviders(
    <NewTaskProvider>
      <TodayContainer />
    </NewTaskProvider>,
  );
}

describe("TodayContainer", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 19, 12, 0));
    mocks.listRange.mockResolvedValue([
      task("1", "Laboratorio de física", at(19, 9), "COMPLETADA"),
      task("2", "Examen de cálculo", at(19, 15)),
      task("3", "Ensayo de historia", at(21, 10)),
    ]);
    mocks.listPage.mockResolvedValue({
      items: [task("9", "Informe atrasado", at(17, 10))],
      page: 0,
      size: 10,
      totalElements: 1,
      totalPages: 1,
      last: true,
    });
    mocks.getStats.mockResolvedValue({ pendientes: 3, completadas: 1, canceladas: 0, total: 4 });
    mocks.reminders.mockResolvedValue([]);
    mocks.labels.mockResolvedValue([]);
    mocks.update.mockResolvedValue({});
  });

  afterEach(() => vi.useRealTimers());

  it("muestra la hora con el reloj elegido y la fecha local", async () => {
    localStorage.setItem("gtm_clock", "12");
    vi.setSystemTime(new Date(2026, 11, 19, 18, 5));
    renderToday();
    expect(await screen.findByText(/^6:05\sPM$/)).toBeVisible();
    expect(screen.getByText(/^sábado,? 19 de diciembre$/)).toBeVisible();
    await userEvent.click(screen.getByRole("radio", { name: "24 h" }));
    expect(await screen.findByText("18:05", { selector: "header time" })).toBeVisible();
    localStorage.removeItem("gtm_clock");
  });

  it("el reloj y la agenda siguen la zona del perfil", async () => {
    vi.setSystemTime(new Date("2026-12-19T18:05:00Z"));
    mocks.listRange.mockResolvedValue([task("2", "Examen de cálculo", "2026-12-19T21:00:00Z")]);
    renderToday();
    await screen.findByRole("heading", { level: 1, name: /Sofía/ });
    act(() => setAppTimeZone("Asia/Tokyo"));
    expect(await screen.findByText(/^0?3:05$/, { selector: "header time" })).toBeVisible();
    expect(screen.getByText(/^domingo,? 20 de diciembre$/)).toBeVisible();
    expect(await screen.findByText("06:00")).toBeVisible();
    act(() => setAppTimeZone("Europe/Madrid"));
    expect(screen.getByText("19:05", { selector: "header time" })).toBeVisible();
    act(() => setAppTimeZone(null));
  });

  it("muestra saludo, progreso, vencidas, agenda y próximos días", async () => {
    renderToday();

    expect(await screen.findByRole("heading", { level: 1, name: "Buenas tardes, Sofía" })).toBeInTheDocument();
    expect(await screen.findByText("1 de 2 completadas hoy")).toBeInTheDocument();

    const overdue = screen.getByRole("region", { name: /Vencidas/ });
    expect(within(overdue).getByRole("link", { name: "Informe atrasado" })).toBeInTheDocument();

    const agenda = screen.getByRole("region", { name: "Agenda de hoy" });
    expect(within(agenda).getByRole("link", { name: "Examen de cálculo" })).toBeInTheDocument();
    expect(within(agenda).getByText("Ahora")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Ensayo de historia" })).toBeInTheDocument();
    expect(mocks.listPage).toHaveBeenCalledWith(
      expect.objectContaining({ estado: "PENDIENTE", sortBy: "fechaVencimiento", direction: "ASC" }),
    );
  });

  it("completa una tarea con actualización optimista y revierte si falla", async () => {
    let rejectUpdate: (error: Error) => void = () => {};
    mocks.update.mockReturnValue(new Promise((_, reject) => (rejectUpdate = reject)));
    renderToday();
    const checkbox = await screen.findByRole("checkbox", { name: "Marcar «Examen de cálculo» como completada" });

    await userEvent.click(checkbox);

    // Antes de que responda la API, la vista ya refleja el cambio.
    expect(await screen.findByText("2 de 2 completadas hoy")).toBeInTheDocument();
    expect(mocks.update).toHaveBeenCalledWith("2", { estado: "COMPLETADA" });

    rejectUpdate(new Error("Sin conexión"));
    expect(await screen.findByText("1 de 2 completadas hoy")).toBeInTheDocument();
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo cambiar el estado");
  });

  it("avisa si falla el cambio de fecha", async () => {
    mocks.update.mockRejectedValueOnce(new Error("Sin conexión"));
    renderToday();
    await userEvent.click(await screen.findByRole("button", { name: "Pasar a hoy: «Informe atrasado»" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo pasar la tarea a hoy");
  });

  it("permite reintentar solo las vencidas sin perder la agenda", async () => {
    mocks.listPage.mockRejectedValueOnce(new Error("Sin conexión"));
    renderToday();
    expect(await screen.findByRole("alert")).toHaveTextContent("tareas vencidas");
    expect(await screen.findByText("Examen de cálculo")).toBeInTheDocument();
    const requests = mocks.listRange.mock.calls.length;
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Informe atrasado")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(mocks.listRange).toHaveBeenCalledTimes(requests);
  });

  it("completa y mueve con la versión leída, y explica un conflicto", async () => {
    const conflict = new ApiClientError("x", 409, { codigo: "CONCURRENT_MODIFICATION" });
    mocks.listRange.mockResolvedValue([{ ...task("2", "Examen de cálculo", at(19, 15)), version: 6 }]);
    mocks.listPage.mockResolvedValue({
      items: [{ ...task("9", "Informe atrasado", at(17, 10)), version: 2 }],
      page: 0, size: 10, totalElements: 1, totalPages: 1, last: true,
    });
    mocks.update.mockRejectedValue(conflict);
    renderToday();

    await userEvent.click(await screen.findByRole("checkbox", { name: "Marcar «Examen de cálculo» como completada" }));
    expect(await screen.findByText(/Alguien cambió estos datos/)).toBeInTheDocument();
    await userEvent.click(await screen.findByRole("button", { name: "Pasar a hoy: «Informe atrasado»" }));
    await waitFor(() => expect(screen.getAllByText(/Alguien cambió estos datos/)).toHaveLength(2));

    expect(mocks.update).toHaveBeenCalledWith("2", { estado: "COMPLETADA", version: 6 });
    expect(mocks.update).toHaveBeenCalledWith("9", expect.objectContaining({ version: 2 }));
    mocks.update.mockReset();
  });

  it("mantiene bloqueada cada tarea que se está guardando", async () => {
    mocks.update.mockReturnValue(new Promise(() => {}));
    renderToday();
    await userEvent.click(await screen.findByRole("checkbox", { name: "Marcar «Examen de cálculo» como completada" }));
    await userEvent.click(screen.getByRole("button", { name: "Pasar a hoy: «Informe atrasado»" }));

    expect(await screen.findByRole("checkbox", { name: /Examen de cálculo/ })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: /Informe atrasado/ })).toBeDisabled();
    mocks.update.mockReset();
  });

  it("pasa una tarea vencida a hoy conservando su hora", async () => {
    renderToday();
    await userEvent.click(await screen.findByRole("button", { name: "Pasar a hoy: «Informe atrasado»" }));

    await waitFor(() => expect(mocks.update).toHaveBeenCalledTimes(1));
    const [, body] = mocks.update.mock.calls[0];
    const moved = new Date(body.fechaVencimiento);
    expect([moved.getDate(), moved.getHours()]).toEqual([19, 10]);
  });
});
