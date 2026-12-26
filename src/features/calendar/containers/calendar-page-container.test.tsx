import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { NewTaskProvider } from "@/features/app-shell/containers/new-task-provider";
import { ApiClientError } from "@/lib/api-client";
import { renderWithProviders } from "@/test/test-utils";
import type { Task } from "@/types/task";
import { CalendarPageContainer } from "./calendar-page-container";

const mocks = vi.hoisted(() => ({
  listRange: vi.fn(),
  update: vi.fn(),
  create: vi.fn(),
  labels: vi.fn(),
}));

vi.mock("@/features/calendar/lib/calendar-service", () => ({
  calendarService: { listRange: mocks.listRange },
}));
vi.mock("@/features/tasks/lib/task-service", () => ({
  taskService: { update: mocks.update, create: mocks.create },
}));
vi.mock("@/features/labels/lib/label-service", () => ({
  labelService: { list: mocks.labels },
}));
vi.mock("@/features/auth/lib/auth-service", () => ({
  authService: { getSession: vi.fn().mockResolvedValue(null), logout: vi.fn() },
}));

const at = (month: number, day: number, hour: number) => new Date(2026, month, day, hour, 0).toISOString();
const task = (id: string, title: string, dueDate: string, status: Task["status"] = "PENDIENTE"): Task => ({
  id,
  title,
  dueDate,
  status,
  priority: "MEDIA",
  labels: [{ id: "c", name: "Cálculo", color: "#24547A" }],
});

const defaultTasks = () => [
  task("1", "Ejercicios de derivadas", at(11, 20, 10)),
  task("2", "Entregar práctica de arreglos", at(11, 20, 16)),
  task("3", "Leer capítulo 4", at(11, 20, 20)),
  task("4", "Parcial de cálculo", at(11, 23, 8)),
  task("5", "Tarea cancelada", at(11, 23, 9), "CANCELADA"),
];

const utc = (date: Date) => `${date.toISOString().slice(0, 19)}Z`;
/** Límites UTC de un periodo a partir de sus días locales extremos. */
const range = (first: Date, last: Date) => [
  utc(first),
  utc(new Date(last.getFullYear(), last.getMonth(), last.getDate(), 23, 59, 59)),
];

// Datos que devuelve la API simulada; `freeze()` deja pendientes las consultas
// siguientes (simula un periodo que tarda en cargar).
let apiTasks: Task[] = [];
let frozen = false;
let failing = false;
const freeze = () => {
  frozen = true;
};

function renderCalendar() {
  return renderWithProviders(
    <NewTaskProvider>
      <CalendarPageContainer />
    </NewTaskProvider>,
  );
}

const periodAnnouncer = () => document.querySelector<HTMLElement>("#cal-anuncio");

describe("CalendarPageContainer", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 20, 12, 0));
    apiTasks = defaultTasks();
    frozen = false;
    failing = false;
    mocks.listRange.mockReset();
    mocks.update.mockReset();
    mocks.listRange.mockImplementation(() => {
      if (frozen) return new Promise<Task[]>(() => {});
      return failing ? Promise.reject(new Error("Sin conexión")) : Promise.resolve(apiTasks);
    });
    mocks.update.mockResolvedValue({});
    mocks.labels.mockResolvedValue([]);
  });

  afterEach(() => vi.useRealTimers());

  it("muestra el mes bien escrito, la cuadrícula y la agenda del día seleccionado", async () => {
    renderCalendar();

    expect(await screen.findByRole("heading", { level: 1, name: "Calendario" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Diciembre de 2026" })).toBeInTheDocument();
    expect(screen.queryByText(/^Calendario$/, { selector: "p" })).toBeNull();

    const grid = await screen.findByRole("grid", { name: "Diciembre de 2026" });
    const today = within(grid).getByRole("gridcell", { name: /domingo, 20 de diciembre.*hoy.*3 tareas/ });
    expect(today).toHaveAttribute("aria-selected", "true");
    expect(within(grid).getByText("+1 más")).toBeInTheDocument();

    const day = screen.getByRole("region", { name: /Domingo, 20 de diciembre/ });
    const links = within(day).getAllByRole("link").map((link) => link.textContent);
    expect(links).toEqual(["Ejercicios de derivadas", "Entregar práctica de arreglos", "Leer capítulo 4"]);
    expect(screen.queryByText("Tarea cancelada")).toBeNull();
    expect(screen.queryByText("Agenda del periodo")).toBeNull();
  });

  it("la cuadrícula sigue el patrón grid de ARIA con un único punto de tabulación", async () => {
    renderCalendar();
    const grid = await screen.findByRole("grid", { name: "Diciembre de 2026" });
    expect(grid).toHaveAccessibleDescription(/flechas/);

    const rows = within(grid).getAllByRole("row");
    expect(rows).toHaveLength(7);
    const headers = within(rows[0]).getAllByRole("columnheader");
    expect(headers).toHaveLength(7);
    expect(headers[0]).toHaveTextContent("L");

    const cells = within(grid).getAllByRole("gridcell");
    expect(cells).toHaveLength(42);
    expect(cells.filter((cell) => cell.tabIndex === 0)).toHaveLength(1);
    expect(cells.filter((cell) => cell.getAttribute("aria-selected") === "true")).toHaveLength(1);
    expect(within(grid).queryAllByRole("button")).toHaveLength(0);
  });

  it("consulta el periodo en UTC a partir de los límites locales de la cuadrícula", async () => {
    renderCalendar();
    await screen.findByRole("grid");
    expect(mocks.listRange).toHaveBeenCalledWith(...range(new Date(2026, 10, 30), new Date(2027, 0, 10)));
  });

  it("precarga el periodo anterior y el siguiente una sola vez", async () => {
    renderCalendar();
    await screen.findByRole("grid");
    const november = range(new Date(2026, 9, 26), new Date(2026, 11, 6));
    const january = range(new Date(2026, 11, 28), new Date(2027, 1, 7));
    await waitFor(() => expect(mocks.listRange).toHaveBeenCalledTimes(3));
    expect(mocks.listRange).toHaveBeenCalledWith(...november);
    expect(mocks.listRange).toHaveBeenCalledWith(...january);

    await userEvent.click(screen.getByRole("button", { name: "Mes siguiente" }));
    // Enero ya estaba en caché: se muestra al instante, sin estado de carga.
    expect(screen.getByRole("grid", { name: "Enero de 2027" })).not.toHaveAttribute("aria-busy");
    // Solo se pide febrero; diciembre sigue fresco en caché.
    await waitFor(() => expect(mocks.listRange).toHaveBeenCalledTimes(4));
    expect(mocks.listRange).toHaveBeenLastCalledWith(...range(new Date(2027, 1, 1), new Date(2027, 2, 14)));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(mocks.listRange).toHaveBeenCalledTimes(4);
  });

  it("navega entre meses con botones de icono con nombre accesible y anuncia el periodo", async () => {
    renderCalendar();
    await screen.findByRole("grid");
    const heading = screen.getByRole("heading", { level: 2, name: "Diciembre de 2026" });
    expect(heading).not.toHaveAttribute("aria-live");
    expect(periodAnnouncer()).toHaveAttribute("role", "status");
    expect(periodAnnouncer()).toBeEmptyDOMElement();

    await userEvent.click(screen.getByRole("button", { name: "Mes siguiente" }));
    expect(screen.getByRole("heading", { level: 2, name: "Enero de 2027" })).toBeInTheDocument();
    expect(periodAnnouncer()).toHaveTextContent("Enero de 2027");

    await userEvent.click(screen.getByRole("button", { name: "Hoy" }));
    expect(screen.getByRole("heading", { level: 2, name: "Diciembre de 2026" })).toBeInTheDocument();
    expect(periodAnnouncer()).toHaveTextContent("Diciembre de 2026");
  });

  it("selecciona días con el teclado y mueve el foco", async () => {
    renderCalendar();
    const grid = await screen.findByRole("grid");
    const today = within(grid).getByRole("gridcell", { name: /20 de diciembre/ });
    today.focus();
    await userEvent.keyboard("{ArrowRight}");
    const next = within(grid).getByRole("gridcell", { name: /21 de diciembre/ });
    expect(next).toHaveAttribute("aria-selected", "true");
    expect(next).toHaveFocus();
    expect(next).toHaveAttribute("tabindex", "0");
    expect(today).toHaveAttribute("tabindex", "-1");
    expect(today).toHaveAttribute("aria-selected", "false");
  });

  it("al cambiar de mes con el teclado el foco lleva la fecha y no hay anuncio duplicado", async () => {
    renderCalendar();
    const grid = await screen.findByRole("grid");
    within(grid).getByRole("gridcell", { name: /20 de diciembre/ }).focus();
    await userEvent.keyboard("{PageDown}");

    expect(screen.getByRole("heading", { level: 2, name: "Enero de 2027" })).toBeInTheDocument();
    const focused = screen.getByRole("gridcell", { name: /^miércoles, 20 de enero de 2027/ });
    expect(focused).toHaveFocus();
    expect(periodAnnouncer()).toBeEmptyDOMElement();
  });

  it("un clic selecciona el día y le da el foco (siguiente Tab parte de ahí)", async () => {
    renderCalendar();
    const grid = await screen.findByRole("grid");
    await userEvent.click(within(grid).getByRole("gridcell", { name: /22 de diciembre/ }));
    expect(screen.getByRole("region", { name: /Martes, 22 de diciembre/ })).toBeInTheDocument();
    expect(within(grid).getByRole("gridcell", { name: /22 de diciembre/ })).toHaveFocus();
  });

  it("abre Nueva tarea con la fecha del doble clic incluso si ya tiene entregas", async () => {
    renderCalendar();
    const grid = await screen.findByRole("grid");
    const cell = within(grid).getByRole("gridcell", { name: /20 de diciembre/ });
    await userEvent.dblClick(within(cell).getByText("20"));
    const dialog = await screen.findByRole("dialog", { name: "Nueva tarea" });
    expect(within(dialog).getByLabelText("Fecha de entrega")).toHaveTextContent("20/12/2026");
  });

  it("ofrece crear una tarea en un día vacío con la fecha ya puesta", async () => {
    renderCalendar();
    const grid = await screen.findByRole("grid");
    await userEvent.click(within(grid).getByRole("gridcell", { name: /22 de diciembre/ }));

    const day = screen.getByRole("region", { name: /Martes, 22 de diciembre/ });
    expect(within(day).getByText("Nada para este día")).toBeInTheDocument();
    await userEvent.click(within(day).getByRole("button", { name: "Añadir tarea" }));

    const dialog = await screen.findByRole("dialog", { name: "Nueva tarea" });
    expect(within(dialog).getByLabelText("Fecha de entrega")).toHaveTextContent("22/12/2026");
  });

  it("completa una tarea desde la agenda del día", async () => {
    renderCalendar();
    const checkbox = await screen.findByRole("checkbox", { name: "Marcar «Ejercicios de derivadas» como completada" });
    await userEvent.click(checkbox);
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith("1", { estado: "COMPLETADA" }));
  });

  it("completa con la versión leída y explica un conflicto", async () => {
    apiTasks = [{ ...task("1", "Ejercicios de derivadas", at(11, 20, 10)), version: 6 }];
    mocks.update.mockRejectedValueOnce(new ApiClientError("x", 409, { codigo: "CONCURRENT_MODIFICATION" }));
    renderCalendar();
    await userEvent.click(
      await screen.findByRole("checkbox", { name: "Marcar «Ejercicios de derivadas» como completada" }),
    );
    expect(await screen.findByText(/Alguien cambió estos datos/)).toBeInTheDocument();
    expect(mocks.update).toHaveBeenCalledWith("1", { estado: "COMPLETADA", version: 6 });
  });

  it("la vista Semana lista los siete días con sus tareas", async () => {
    renderCalendar();
    await screen.findByRole("grid");
    const weekButton = screen.getByRole("button", { name: "Semana" });
    await userEvent.click(weekButton);

    expect(weekButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { level: 2, name: /14\s–\s20 de dic de 2026/ })).toBeInTheDocument();
    expect(await screen.findAllByRole("heading", { level: 3 })).toHaveLength(7);
    const sunday = screen.getByRole("region", { name: /Domingo, 20 de diciembre/ });
    expect(within(sunday).getAllByRole("link")).toHaveLength(3);
    expect((await screen.findAllByText("Sin entregas")).length).toBeGreaterThan(0);
  });

  it("mientras carga otro mes no afirma que el día elegido está vacío", async () => {
    renderCalendar();
    await screen.findByRole("grid");
    freeze();
    // Noviembre ya se precargó; octubre queda pendiente.
    await userEvent.click(screen.getByRole("button", { name: "Mes anterior" }));
    await userEvent.click(screen.getByRole("button", { name: "Mes anterior" }));

    expect(screen.getByRole("heading", { level: 2, name: "Octubre de 2026" })).toBeInTheDocument();
    const day = screen.getByRole("region", { name: /Jueves, 1 de octubre/ });
    expect(day).toHaveAttribute("aria-busy", "true");
    expect(within(day).queryByText("Nada para este día")).toBeNull();
  });

  it("mientras carga otra semana no muestra «Sin entregas» en días aún sin datos", async () => {
    renderCalendar();
    await screen.findByRole("grid");
    freeze();
    await userEvent.click(screen.getByRole("button", { name: "Semana" }));
    await userEvent.click(screen.getByRole("button", { name: "Semana siguiente" }));

    expect(screen.getByRole("heading", { level: 2, name: /21\s–\s27 de dic de 2026/ })).toBeInTheDocument();
    expect(screen.queryByText("Sin entregas")).toBeNull();
    expect(screen.getByRole("region", { name: /Miércoles, 23 de diciembre/ })).toBeInTheDocument();
  });

  it("completar una tarea mientras carga el periodo se refleja al instante", async () => {
    apiTasks = [task("9", "Ensayo de historia", new Date(2027, 1, 3, 10).toISOString())];
    mocks.update.mockReturnValue(new Promise(() => {}));
    renderCalendar();
    await screen.findByRole("grid");
    freeze();
    // Enero viene de la precarga; febrero queda pendiente y muestra datos de enero.
    await userEvent.click(screen.getByRole("button", { name: "Mes siguiente" }));
    await waitFor(() => expect(mocks.listRange).toHaveBeenCalledTimes(4));
    await userEvent.click(screen.getByRole("button", { name: "Mes siguiente" }));
    expect(screen.getByRole("grid", { name: "Febrero de 2027" })).toHaveAttribute("aria-busy", "true");
    await userEvent.click(screen.getByRole("gridcell", { name: /^miércoles, 3 de febrero/ }));

    const checkbox = screen.getByRole("checkbox", { name: "Marcar «Ensayo de historia» como completada" });
    await userEvent.click(checkbox);
    expect(mocks.update).toHaveBeenCalledWith("9", { estado: "COMPLETADA" });
    expect(screen.getByRole("checkbox", { name: /Ensayo de historia/ })).toBeChecked();
  });

  it("si no se guarda el cambio de una tarea lo revierte y lo explica", async () => {
    mocks.update.mockRejectedValueOnce(new Error("500"));
    renderCalendar();
    const name = "Marcar «Ejercicios de derivadas» como completada";
    await userEvent.click(await screen.findByRole("checkbox", { name }));

    expect(await screen.findByText("No se guardó el cambio de la tarea. Vuelve a intentarlo.")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name })).toBeEnabled();
  });

  it("retira el aviso de un cambio fallido al pasar a otro periodo", async () => {
    mocks.update.mockRejectedValueOnce(new Error("500"));
    renderCalendar();
    await userEvent.click(
      await screen.findByRole("checkbox", { name: "Marcar «Ejercicios de derivadas» como completada" }),
    );
    const message = "No se guardó el cambio de la tarea. Vuelve a intentarlo.";
    await screen.findByText(message);

    await userEvent.click(screen.getByRole("button", { name: "Mes siguiente" }));
    expect(screen.queryByText(message)).not.toBeInTheDocument();
  });

  it("si la carga falla explica qué pasó y permite reintentar", async () => {
    mocks.listRange.mockRejectedValueOnce(new Error("Sin conexión"));
    renderCalendar();
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("No pudimos cargar el calendario.");
    await userEvent.click(within(alert).getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("grid")).toBeInTheDocument();
  });

  it("si falla una recarga conserva la cuadrícula y el reintento se muestra ocupado", async () => {
    renderCalendar();
    await screen.findByRole("grid");
    failing = true;
    // Completar una tarea recarga las vistas; esa recarga falla.
    await userEvent.click(screen.getByRole("checkbox", { name: "Marcar «Ejercicios de derivadas» como completada" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("No pudimos cargar el calendario.");
    expect(screen.getByRole("grid", { name: "Diciembre de 2026" })).toBeInTheDocument();

    failing = false;
    freeze();
    await userEvent.click(within(alert).getByRole("button", { name: "Reintentar" }));
    const retrying = within(alert).getByRole("button", { name: "Reintentando…" });
    expect(retrying).toBeDisabled();
    expect(retrying).toHaveAttribute("aria-busy", "true");
  });
});
