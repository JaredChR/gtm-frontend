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
    await userEvent.click(screen.getByLabelText("Hora"));
    for (const [label, value] of [["Horas", "14"], ["Minutos", "30"]]) {
      const input = screen.getByLabelText(label);
      await userEvent.clear(input);
      await userEvent.type(input, value);
    }
    await userEvent.click(screen.getByRole("button", { name: "Aplicar" }));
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

  it("elige un día bisiesto, permite cancelar y quitar la fecha", async () => {
    renderWithProviders(<TaskQuickForm defaultDate="2028-01-31" />);
    const date = screen.getByLabelText("Fecha de entrega");
    await userEvent.click(date);
    await userEvent.click(screen.getByRole("button", { name: "Mes siguiente" }));
    await userEvent.click(screen.getByRole("button", { name: /martes, 29 de febrero de 2028/i }));
    await userEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(date).toHaveTextContent("29/02/2028");
    await userEvent.click(date);
    expect(screen.queryByRole("button", { name: /^(Hoy|Mañana)$/ })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Mes siguiente" }));
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(date).toHaveTextContent("29/02/2028");
    await userEvent.click(date);
    await userEvent.click(screen.getByRole("button", { name: "Quitar" }));
    expect(screen.getByLabelText("Hora")).toBeDisabled();
  });

  it("salta de año y mes sin perder el día y ajusta el fin de mes", async () => {
    renderWithProviders(<TaskQuickForm defaultDate="2028-01-31" />);
    const date = screen.getByLabelText("Fecha de entrega");
    await userEvent.click(date);
    await userEvent.click(screen.getByRole("button", { name: "31 de enero de 2028" }));
    await userEvent.click(screen.getByRole("button", { name: "2028" }));
    await userEvent.click(screen.getByRole("button", { name: "2029" }));
    await userEvent.click(screen.getByRole("button", { name: /febrero/i }));
    await userEvent.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(date).toHaveTextContent("28/02/2029");
  });

  it("avisa si la fecha ya pasó, sin impedir crear la tarea", async () => {
    createMock.mockResolvedValue({ id: "2", title: "Ensayo", status: "PENDIENTE", priority: "MEDIA" });
    renderWithProviders(<TaskQuickForm defaultDate="2020-01-10" />);
    expect(screen.getByText(/la tarea se creará como atrasada/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Título"), "Ensayo");
    await userEvent.click(screen.getByRole("button", { name: "Crear tarea" }));
    await waitFor(() => expect(createMock).toHaveBeenCalledTimes(1));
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
