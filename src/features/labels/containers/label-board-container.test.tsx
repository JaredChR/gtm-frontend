import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { ApiClientError } from "@/lib/api-client";
import { renderWithProviders } from "@/test/test-utils";
import type { Task } from "@/types/task";
import { LabelBoardContainer } from "./label-board-container";

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  listPage: vi.fn(),
}));

vi.mock("../lib/label-service", () => ({
  labelService: { list: mocks.list, create: mocks.create, update: mocks.update, remove: mocks.remove },
}));
vi.mock("@/features/tasks/lib/task-service", () => ({
  taskService: { listPage: mocks.listPage },
}));
vi.mock("@/features/auth/lib/auth-service", () => ({
  authService: {
    getSession: vi.fn().mockResolvedValue({ id: "1", email: "s@example.com", displayName: "Sofía" }),
    logout: vi.fn(),
  },
}));

const labels = [
  { id: "1", name: "Cálculo", color: "#3C7FC4" },
  { id: "4", name: "Física", color: "#11684B" },
];

const pending = (id: string, labelIds: string[]): Task => ({
  id,
  title: `Tarea ${id}`,
  status: "PENDIENTE",
  priority: "MEDIA",
  labels: labelIds.map((labelId) => ({ id: labelId, name: labelId, color: "#000000" })),
});

function page(items: Task[], last = true) {
  return { items, page: 0, size: 100, totalElements: items.length, totalPages: 1, last };
}

describe("LabelBoardContainer", () => {
  beforeEach(() => {
    mocks.list.mockResolvedValue(labels);
    mocks.listPage.mockResolvedValue(page([pending("1", ["1"]), pending("2", ["1"]), pending("3", [])]));
  });

  it("lista las materias en filas con enlace a sus tareas y pendientes", async () => {
    renderWithProviders(<LabelBoardContainer />);

    expect(screen.getByRole("heading", { level: 1, name: "Materias y etiquetas" })).toBeInTheDocument();
    const list = await screen.findByRole("list", { name: "Tus materias" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);

    // El nombre accesible sale del texto visible: materia, pendientes y acción.
    const calculo = await within(list).findByRole("link", { name: /^Cálculo[\s,]+2 pendientes[\s,]+Ver tareas$/ });
    expect(calculo).toHaveAttribute("href", "/tareas?etiqueta=1");
    expect(within(list).getByRole("link", { name: /^Física[\s,]+Sin pendientes[\s,]+Ver tareas$/ })).toHaveAttribute(
      "href",
      "/tareas?etiqueta=4",
    );
    expect(within(list).getByText("Cálculo", { exact: true })).toBeInTheDocument();
    expect(screen.queryByText("Etiquetas", { exact: true })).not.toBeInTheDocument();
    expect(mocks.listPage).toHaveBeenCalledTimes(1);
    expect(mocks.listPage).toHaveBeenCalledWith(expect.objectContaining({ estado: "PENDIENTE", size: 100 }));
  });

  it("omite los contadores si hay más pendientes de los que caben en una página", async () => {
    mocks.listPage.mockResolvedValue(page([pending("1", ["1"])], false));
    renderWithProviders(<LabelBoardContainer />);

    expect(await screen.findByRole("link", { name: /^Cálculo[\s,]+Ver tareas$/ })).toBeInTheDocument();
    expect(screen.queryByText(/pendiente/)).not.toBeInTheDocument();
  });

  it("crea una materia desde el diálogo con un color de la paleta", async () => {
    const user = userEvent.setup();
    mocks.create.mockResolvedValue({ id: "9", name: "Inglés", color: "#3F8A3A" });
    renderWithProviders(<LabelBoardContainer />);
    await screen.findByRole("list", { name: "Tus materias" });

    await user.click(screen.getByRole("button", { name: "Nueva materia" }));
    const dialog = screen.getByRole("dialog", { name: "Nueva materia" });
    const name = within(dialog).getByLabelText("Nombre");
    expect(name).toHaveFocus();
    // Propone el primer color libre: Azul ya lo usa «Cálculo».
    expect(within(dialog).getByRole("radio", { name: "Turquesa" })).toBeChecked();

    await user.click(within(dialog).getByRole("button", { name: "Crear materia" }));
    expect(await within(dialog).findByText("Escribe un nombre para la materia.")).toBeInTheDocument();
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(mocks.create).not.toHaveBeenCalled();

    await user.type(name, "  Inglés ");
    await user.click(within(dialog).getByRole("radio", { name: "Verde" }));
    expect(within(dialog).getByText("Seleccionado: Verde")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Crear materia" }));

    await waitFor(() => expect(mocks.create).toHaveBeenCalledWith({ nombre: "Inglés", colorHex: "#3F8A3A" }));
    expect(await screen.findByText("Materia «Inglés» creada.")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("impide duplicar un nombre existente y muestra el conflicto del servidor", async () => {
    const user = userEvent.setup();
    mocks.create.mockRejectedValue(new ApiClientError("Ya existe una etiqueta con el nombre: Química", 409));
    renderWithProviders(<LabelBoardContainer />);
    await screen.findByRole("list", { name: "Tus materias" });

    await user.click(screen.getByRole("button", { name: "Nueva materia" }));
    const dialog = screen.getByRole("dialog", { name: "Nueva materia" });
    const name = within(dialog).getByLabelText("Nombre");
    await user.type(name, "cálculo");
    await user.click(within(dialog).getByRole("button", { name: "Crear materia" }));
    expect(await within(dialog).findByText("Ya tienes una materia con ese nombre. Elige otro.")).toBeInTheDocument();
    expect(mocks.create).not.toHaveBeenCalled();

    await user.clear(name);
    await user.type(name, "Química");
    await user.click(within(dialog).getByRole("button", { name: "Crear materia" }));
    await waitFor(() => expect(mocks.create).toHaveBeenCalledTimes(1));
    expect(await within(dialog).findByText("Ya tienes una materia con ese nombre. Elige otro.")).toBeInTheDocument();
    expect(name).toHaveAttribute("aria-invalid", "true");
  });

  it("toma un color de la pantalla y conserva el actual si se cancela", async () => {
    const user = userEvent.setup();
    const open = vi.fn().mockResolvedValueOnce({ sRGBHex: "#AB12CD" }).mockRejectedValueOnce(new DOMException("", "AbortError"));
    vi.stubGlobal("EyeDropper", class { open = open; });
    try {
      renderWithProviders(<LabelBoardContainer />);
      await user.click(await screen.findByRole("button", { name: "Editar Física" }));
      const sample = screen.getByRole("button", { name: "Tomar de la pantalla" });
      const hex = screen.getByRole("textbox", { name: "Elige el color personalizado" });

      await user.click(sample);
      await waitFor(() => expect(hex).toHaveValue("#ab12cd"));
      await user.click(sample);
      await waitFor(() => expect(sample).toBeEnabled());
      expect(open).toHaveBeenCalledTimes(2);
      expect(hex).toHaveValue("#ab12cd");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("sincroniza los campos HSV con HEX y no deja escribir fuera de rango", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LabelBoardContainer />);
    await user.click(await screen.findByRole("button", { name: "Editar Física" }));
    const hex = screen.getByRole("textbox", { name: "Elige el color personalizado" });
    for (const [name, value] of [["Tono", "360"], ["Saturación", "100"], ["Brillo", "100"]]) {
      const field = screen.getByRole("textbox", { name });
      await user.clear(field);
      await user.type(field, value);
      expect(screen.getByRole("slider", { name })).toHaveValue(value);
    }
    expect(hex).toHaveValue("#ff0000");
    for (const [name, typed, kept] of [["Tono", "361", "36"], ["Saturación", "101", "10"], ["Brillo", "-1.5a", "15"]]) {
      const field = screen.getByRole("textbox", { name });
      await user.clear(field);
      await user.type(field, typed);
      expect(field).toHaveValue(kept);
      expect(screen.getByRole("slider", { name })).toHaveValue(kept);
      await user.clear(field);
      expect(field).toHaveValue("");
      await user.tab();
      expect(field).toHaveValue(kept);
    }
    fireEvent.change(hex, { target: { value: "#00ff00" } });
    expect(screen.getByRole("textbox", { name: "Tono" })).toHaveValue("120");
  });

  it("edita una materia con color personalizado en el mismo diálogo", async () => {
    const user = userEvent.setup();
    mocks.update.mockResolvedValue({ id: "4", name: "Física II", color: "#11684B" });
    renderWithProviders(<LabelBoardContainer />);
    await screen.findByRole("list", { name: "Tus materias" });

    await user.click(screen.getByRole("button", { name: "Editar Física" }));
    const dialog = screen.getByRole("dialog", { name: "Editar materia" });
    const name = within(dialog).getByLabelText("Nombre");
    expect(name).toHaveValue("Física");
    expect(within(dialog).getByRole("radio", { name: "Personalizado" })).toBeChecked();
    expect(within(dialog).getByLabelText("Elige el color personalizado")).toHaveValue("#11684b");
    const hex = within(dialog).getByRole("textbox", { name: "Elige el color personalizado" });
    await user.clear(hex);
    await user.type(hex, "#ff0000");
    const hue = within(dialog).getByRole("slider", { name: "Tono" });
    fireEvent.change(hue, { target: { value: "120" } });
    expect(hex).toHaveValue("#00ff00");
    await user.click(within(dialog).getByRole("button", { name: "Volver al color inicial" }));
    expect(hex).toHaveValue("#11684b");
    await user.clear(hex);
    await user.type(hex, "0f0");
    await user.tab();
    expect(hex).toHaveValue("#00ff00");

    await user.clear(name);
    await user.type(name, "Física II");
    await user.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() =>
      expect(mocks.update).toHaveBeenCalledWith("4", { nombre: "Física II", colorHex: "#00FF00" }),
    );
    expect(await screen.findByText("Cambios guardados en «Física II».")).toBeInTheDocument();
  });

  it("pide confirmación antes de eliminar y explica que las tareas se conservan", async () => {
    const user = userEvent.setup();
    mocks.remove.mockResolvedValue(undefined);
    renderWithProviders(<LabelBoardContainer />);
    await screen.findByRole("list", { name: "Tus materias" });

    await user.click(screen.getByRole("button", { name: "Eliminar Física" }));
    let confirm = screen.getByRole("alertdialog", { name: "¿Eliminar «Física»?" });
    expect(confirm).toHaveAccessibleDescription(/tareas de esta materia se conservan/);
    await user.click(within(confirm).getByRole("button", { name: "Cancelar" }));
    expect(mocks.remove).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Eliminar Física" }));
    confirm = screen.getByRole("alertdialog", { name: "¿Eliminar «Física»?" });
    await user.click(within(confirm).getByRole("button", { name: "Eliminar materia" }));

    await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith("4"));
    expect(await screen.findByText("«Física» eliminada. Sus tareas se conservan.")).toBeInTheDocument();
    // El botón pulsado desaparece con la fila: el foco pasa al encabezado de la lista.
    await waitFor(() => expect(screen.getByRole("heading", { level: 2, name: "Tus materias" })).toHaveFocus());
  });

  it("no muestra mensajes internos del servidor al fallar el guardado", async () => {
    const user = userEvent.setup();
    mocks.create.mockRejectedValue(new ApiClientError("Error interno del servidor", 500));
    renderWithProviders(<LabelBoardContainer />);
    await screen.findByRole("list", { name: "Tus materias" });

    await user.click(screen.getByRole("button", { name: "Nueva materia" }));
    const dialog = screen.getByRole("dialog", { name: "Nueva materia" });
    await user.type(within(dialog).getByLabelText("Nombre"), "Química");
    await user.click(within(dialog).getByRole("button", { name: "Crear materia" }));

    expect(await within(dialog).findByText("No se pudo guardar la materia. Inténtalo de nuevo.")).toBeInTheDocument();
    expect(screen.queryByText("Error interno del servidor")).not.toBeInTheDocument();
  });

  it("actualiza la lista si la materia ya no existía al eliminarla", async () => {
    const user = userEvent.setup();
    mocks.remove.mockRejectedValue(new ApiClientError("Etiqueta no encontrada con ID: 4", 404));
    renderWithProviders(<LabelBoardContainer />);
    await screen.findByRole("list", { name: "Tus materias" });
    expect(mocks.list).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Eliminar Física" }));
    const confirm = screen.getByRole("alertdialog", { name: "¿Eliminar «Física»?" });
    await user.click(within(confirm).getByRole("button", { name: "Eliminar materia" }));

    expect(await screen.findByText("«Física» ya no existía. Actualizamos la lista.")).toBeInTheDocument();
    await waitFor(() => expect(mocks.list).toHaveBeenCalledTimes(2));
    expect(screen.queryByText(/Etiqueta no encontrada/)).not.toBeInTheDocument();
  });

  it("anuncia la carga de las materias", async () => {
    mocks.list.mockReturnValue(new Promise(() => {}));
    renderWithProviders(<LabelBoardContainer />);

    expect(await screen.findByRole("status")).toHaveTextContent("Cargando tus materias…");
  });

  it("orienta a crear la primera materia cuando no hay ninguna", async () => {
    mocks.list.mockResolvedValue([]);
    renderWithProviders(<LabelBoardContainer />);

    expect(await screen.findByText("Crea tu primera materia")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nueva materia" })).toBeInTheDocument();
  });

  it("muestra el error de carga con opción de reintentar", async () => {
    const user = userEvent.setup();
    mocks.list.mockRejectedValueOnce(new Error("offline"));
    renderWithProviders(<LabelBoardContainer />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("No se pudieron cargar tus materias.");
    await user.click(within(alert).getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("list", { name: "Tus materias" })).toBeInTheDocument();
  });
});
