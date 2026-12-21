import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { renderWithProviders } from "@/test/test-utils";
import { TaskQuickForm } from "./task-quick-form";

const { createMock, labelsMock } = vi.hoisted(() => ({
  createMock: vi.fn(),
  labelsMock: vi.fn(),
}));

vi.mock("../lib/task-service", () => ({
  taskService: { create: createMock },
}));
vi.mock("@/features/labels/lib/label-service", () => ({
  labelService: { list: labelsMock },
}));
vi.mock("@/features/auth/lib/auth-service", () => ({
  authService: { getSession: vi.fn().mockRejectedValue(new Error("anon")), logout: vi.fn() },
}));

describe("TaskQuickForm", () => {
  beforeEach(() => {
    createMock.mockReset();
    labelsMock.mockResolvedValue([{ id: "4", name: "Física", color: "#24547A" }]);
  });

  it("valida el título antes de enviar", async () => {
    renderWithProviders(<TaskQuickForm defaultDate="2026-12-19" />);
    await userEvent.type(screen.getByLabelText("Título"), "ab");
    await userEvent.click(screen.getByRole("button", { name: "Crear tarea" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/3 y 120/);
    expect(screen.getByLabelText("Título")).toHaveAttribute("aria-invalid", "true");
    expect(createMock).not.toHaveBeenCalled();
  });

  it("crea la tarea con fecha, hora, prioridad y materia", async () => {
    createMock.mockResolvedValue({ id: "9", title: "Laboratorio", status: "PENDIENTE", priority: "ALTA" });
    const onCreated = vi.fn();
    renderWithProviders(<TaskQuickForm defaultDate="2026-12-19" onCreated={onCreated} />);

    await userEvent.type(screen.getByLabelText("Título"), "  Laboratorio  ");
    await userEvent.type(screen.getByLabelText("Descripción"), "  Revisar gráficos  ");
    await userEvent.type(screen.getByLabelText("Hora"), "14:30");
    await userEvent.click(screen.getByRole("radio", { name: "Alta" }));
    await screen.findByRole("option", { name: "Física" });
    await userEvent.selectOptions(screen.getByLabelText("Materia"), "4");
    await userEvent.click(screen.getByRole("button", { name: "Crear tarea" }));

    await waitFor(() => expect(createMock).toHaveBeenCalledTimes(1));
    expect(createMock).toHaveBeenCalledWith({
      titulo: "Laboratorio",
      descripcion: "Revisar gráficos",
      prioridad: "ALTA",
      fechaVencimiento: new Date(2026, 11, 19, 14, 30).toISOString().slice(0, 19) + "Z",
      etiquetasIds: [4],
    });
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(expect.objectContaining({ id: "9" })));
  });

  it("permite crear sin fecha", async () => {
    createMock.mockResolvedValue({ id: "1", title: "Leer", status: "PENDIENTE", priority: "MEDIA" });
    renderWithProviders(<TaskQuickForm defaultDate="" />);
    await userEvent.type(screen.getByLabelText("Título"), "Leer artículo");
    await userEvent.click(screen.getByRole("button", { name: "Crear tarea" }));

    await waitFor(() =>
      expect(createMock).toHaveBeenCalledWith({
        titulo: "Leer artículo",
        prioridad: "MEDIA",
        // Sin fecha se omite el campo: CrearTareaRequest no admite null.
        fechaVencimiento: undefined,
        etiquetasIds: undefined,
      }),
    );
  });
});
