import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { vi } from "vitest";
import { NewTaskProvider } from "@/features/app-shell/containers/new-task-provider";
import { ApiClientError } from "@/lib/api-client";
import { renderWithProviders } from "@/test/test-utils";
import type { Task } from "@/types/task";
import { TaskListContainer } from "./task-list-container";

const { listMock, labelsMock, updateMock, removeMock, statsMock } = vi.hoisted(
  () => ({
    listMock: vi.fn(),
    labelsMock: vi.fn(),
    updateMock: vi.fn(),
    removeMock: vi.fn(),
    statsMock: vi.fn(),
  }),
);

vi.mock("../lib/task-service", () => ({
  taskService: {
    listPage: listMock,
    create: vi.fn(),
    update: updateMock,
    remove: removeMock,
    getStats: statsMock,
  },
}));
vi.mock("@/features/labels/lib/label-service", () => ({
  labelService: { list: labelsMock },
}));
vi.mock("@/features/auth/lib/auth-service", () => ({
  authService: {
    getSession: vi.fn().mockRejectedValue(new Error("anon")),
    logout: vi.fn(),
  },
}));

function task(partial: Partial<Task> & Pick<Task, "id" | "title">): Task {
  return {
    priority: "MEDIA",
    status: "PENDIENTE",
    labels: [],
    subtasks: [],
    reminders: [],
    attachments: [],
    ...partial,
  };
}

const withProvider = (ui: ReactNode) =>
  renderWithProviders(<NewTaskProvider>{ui}</NewTaskProvider>);

describe("TaskListContainer", () => {
  beforeEach(() => {
    listMock.mockReset().mockResolvedValue({ items: [], last: true });
    updateMock.mockReset().mockResolvedValue({});
    removeMock.mockReset().mockResolvedValue(undefined);
    statsMock.mockResolvedValue({
      pendientes: 2,
      completadas: 1,
      canceladas: 0,
      total: 3,
    });
    labelsMock.mockResolvedValue([
      { id: "4", name: "Física", color: "#24547A" },
    ]);
  });

  it("muestra por defecto las pendientes y aplica búsqueda y materia de la URL", async () => {
    withProvider(<TaskListContainer initialSearch="examen" etiquetaId="4" />);

    await waitFor(() =>
      expect(listMock).toHaveBeenCalledWith(
        expect.objectContaining({
          search: "examen",
          etiquetaId: "4",
          estado: "PENDIENTE",
        }),
      ),
    );
    expect(screen.getByLabelText("Buscar")).toHaveValue("examen");
    expect(
      await screen.findByRole("option", { name: "Física", selected: true }),
    ).toBeInTheDocument();
  });

  it("pide al servidor el orden de agenda: entrega ascendente en pendientes, descendente en completadas", async () => {
    withProvider(<TaskListContainer />);
    await waitFor(() =>
      expect(listMock).toHaveBeenCalledWith(
        expect.objectContaining({ sortBy: "fechaVencimiento", direction: "ASC", page: 0 }),
      ),
    );
    await userEvent.click(screen.getByRole("radio", { name: /Completadas/ }));
    await waitFor(() =>
      expect(listMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ estado: "COMPLETADA", sortBy: "fechaVencimiento", direction: "DESC" }),
      ),
    );
  });

  it("mantiene visible el listado anterior mientras carga otro filtro", async () => {
    listMock.mockResolvedValueOnce({ last: true, items: [task({ id: "1", title: "Ensayo de historia" })] });
    listMock.mockReturnValue(new Promise(() => {}));
    withProvider(<TaskListContainer />);

    await screen.findByRole("link", { name: "Ensayo de historia" });
    await userEvent.click(screen.getByRole("radio", { name: /Completadas/ }));
    await waitFor(() => expect(listMock).toHaveBeenCalledTimes(2));
    expect(screen.getByRole("link", { name: "Ensayo de historia" })).toBeInTheDocument();
    expect(screen.queryByText("Cargando tareas...")).not.toBeInTheDocument();
  });

  it("cambia de estado con el selector y notifica el cambio de materia", async () => {
    const onEtiquetaChange = vi.fn();
    withProvider(
      <TaskListContainer etiquetaId="4" onEtiquetaChange={onEtiquetaChange} />,
    );

    await userEvent.click(screen.getByRole("radio", { name: /Completadas/ }));
    await waitFor(() =>
      expect(listMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ estado: "COMPLETADA" }),
      ),
    );

    await screen.findByRole("option", { name: "Física" });
    await userEvent.selectOptions(screen.getByLabelText("Materia"), "");
    expect(onEtiquetaChange).toHaveBeenCalledWith(undefined);
  });

  it("agrupa las tareas por fecha de entrega", async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    listMock.mockResolvedValue({
      last: true,
      items: [
        task({
          id: "1",
          title: "Resumen de vectores",
          dueDate: yesterday.toISOString(),
        }),
        task({ id: "2", title: "Comprar calculadora" }),
      ],
    });
    withProvider(<TaskListContainer />);

    const overdue = await screen.findByRole("region", { name: /Vencidas/ });
    expect(
      within(overdue).getByRole("link", { name: "Resumen de vectores" }),
    ).toBeInTheDocument();
    const noDate = screen.getByRole("region", { name: /Sin fecha/ });
    expect(
      within(noDate).getByRole("link", { name: "Comprar calculadora" }),
    ).toBeInTheDocument();
  });

  it("pide confirmación antes de eliminar", async () => {
    listMock.mockResolvedValue({
      last: true,
      items: [task({ id: "7", title: "Leer capítulo 4" })],
    });
    withProvider(<TaskListContainer />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Eliminar «Leer capítulo 4»" }),
    );
    const dialog = await screen.findByRole("alertdialog");
    expect(removeMock).not.toHaveBeenCalled();

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Eliminar tarea" }),
    );
    await waitFor(() => expect(removeMock).toHaveBeenCalledWith("7"));
    expect(
      await screen.findByText("Tarea «Leer capítulo 4» eliminada."),
    ).toBeInTheDocument();
  });

  it("marca la casilla al instante y solo bloquea la fila que se guarda", async () => {
    listMock.mockResolvedValue({
      last: true,
      items: [task({ id: "3", title: "Parcial de cálculo" }), task({ id: "4", title: "Lectura" })],
    });
    updateMock.mockReturnValue(new Promise(() => {}));
    withProvider(<TaskListContainer />);

    const check = await screen.findByRole("checkbox", { name: "Marcar «Parcial de cálculo» como completada" });
    await userEvent.click(check);
    expect(await screen.findByRole("checkbox", { name: "Marcar «Parcial de cálculo» como pendiente" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Marcar «Lectura» como completada" })).toBeEnabled();
  });

  it("completa una tarea y permite deshacerlo", async () => {
    listMock.mockResolvedValue({
      last: true,
      items: [task({ id: "3", title: "Parcial de cálculo" })],
    });
    withProvider(<TaskListContainer />);

    await userEvent.click(
      await screen.findByRole("checkbox", {
        name: "Marcar «Parcial de cálculo» como completada",
      }),
    );
    await waitFor(() =>
      expect(updateMock).toHaveBeenCalledWith("3", { estado: "COMPLETADA" }),
    );

    await userEvent.click(
      await screen.findByRole("button", { name: "Deshacer" }),
    );
    await waitFor(() =>
      expect(updateMock).toHaveBeenLastCalledWith("3", { estado: "PENDIENTE" }),
    );
  });

  it("completa con la versión leída y deshace con la que devolvió la API", async () => {
    listMock.mockResolvedValue({ last: true, items: [task({ id: "3", title: "Parcial", version: 4 })] });
    updateMock.mockResolvedValue({ version: 5 });
    withProvider(<TaskListContainer />);

    await userEvent.click(await screen.findByRole("checkbox", { name: "Marcar «Parcial» como completada" }));
    await userEvent.click(await screen.findByRole("button", { name: "Deshacer" }));

    await waitFor(() => expect(updateMock).toHaveBeenCalledTimes(2));
    expect(updateMock.mock.calls).toEqual([
      ["3", { estado: "COMPLETADA", version: 4 }],
      ["3", { estado: "PENDIENTE", version: 5 }],
    ]);
  });

  it("avisa y recarga si la tarea cambió en otra sesión", async () => {
    listMock.mockResolvedValue({ last: true, items: [task({ id: "3", title: "Parcial", version: 4 })] });
    updateMock.mockRejectedValue(new ApiClientError("x", 409, { codigo: "CONCURRENT_MODIFICATION" }));
    withProvider(<TaskListContainer />);

    const check = await screen.findByRole("checkbox", { name: "Marcar «Parcial» como completada" });
    const before = listMock.mock.calls.length;
    await userEvent.click(check);

    expect(await screen.findByText(/Alguien cambió estos datos/)).toBeInTheDocument();
    await waitFor(() => expect(listMock.mock.calls.length).toBeGreaterThan(before));
  });

  it("mantiene las tareas anteriores al cargar otra página", async () => {
    listMock.mockImplementation(({ page }) => ({
      items: [task({ id: String(page), title: `Lectura ${page}` })],
      last: page === 1,
    }));
    withProvider(<TaskListContainer />);
    await userEvent.click(
      await screen.findByRole("button", { name: "Cargar más tareas" }),
    );
    expect(await screen.findByText("Lectura 1")).toBeInTheDocument();
    expect(screen.getByText("Lectura 0")).toBeInTheDocument();
    expect(screen.queryByText("Cargar más tareas")).not.toBeInTheDocument();
  });

  it("filtra canceladas y conserva su estado al deshacer", async () => {
    listMock.mockResolvedValue({
      last: true,
      items: [task({ id: "5", title: "Lectura", status: "CANCELADA" })],
    });
    withProvider(<TaskListContainer />);
    await userEvent.click(screen.getByRole("radio", { name: /Canceladas/ }));
    await waitFor(() =>
      expect(listMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ estado: "CANCELADA" }),
      ),
    );
    await userEvent.click(
      await screen.findByRole("checkbox", { name: /Marcar «Lectura»/ }),
    );
    await userEvent.click(
      await screen.findByRole("button", { name: "Deshacer" }),
    );
    await waitFor(() =>
      expect(updateMock).toHaveBeenLastCalledWith("5", { estado: "CANCELADA" }),
    );
  });
});
