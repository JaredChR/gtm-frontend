import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { getAppTimeZone, setAppTimeZone } from "@/lib/time-zone";
import { renderWithProviders } from "@/test/test-utils";
import { QuickCapture } from "./quick-capture";

const create = vi.hoisted(() => vi.fn());
vi.mock("@/features/tasks/lib/task-service", () => ({ taskService: { create } }));
vi.mock("@/features/auth/lib/auth-service", () => ({ authService: { getSession: vi.fn().mockResolvedValue(null) } }));

it("avisa de una hora que el cambio de horario se salta en vez de mover la tarea", async () => {
  create.mockClear();
  renderWithProviders(<QuickCapture now={new Date(2027, 2, 14, 0)} onCreated={() => {}} />);
  await waitFor(() => expect(getAppTimeZone()).toBeDefined());
  setAppTimeZone("America/New_York");
  await userEvent.type(screen.getByLabelText("Añadir una tarea para hoy"), "Informe");
  await userEvent.click(screen.getByRole("button", { name: /Hora/ }));
  const dialog = screen.getByRole("dialog");
  for (const [label, value] of [["Hora", "02"], ["Minutos", "30"]]) {
    const field = within(dialog).getByRole("textbox", { name: new RegExp(label) });
    await userEvent.clear(field);
    await userEvent.type(field, value);
  }
  const am = within(dialog).queryByRole("radio", { name: "AM" });
  if (am) await userEvent.click(am);
  await userEvent.click(within(dialog).getByRole("button", { name: "Aplicar" }));
  expect(await screen.findByText(/Esa hora no existe ese día/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Añadir" })).toBeDisabled();
  expect(create).not.toHaveBeenCalled();
  setAppTimeZone(null);
});

it("añade varias tareas seguidas", async () => {
  create.mockImplementation(async (input) => ({ id: input.titulo, title: input.titulo }));
  renderWithProviders(<QuickCapture now={new Date(2026, 11, 22, 12)} onCreated={() => {}} />);
  const title = screen.getByLabelText("Añadir una tarea para hoy");
  for (const [index, text] of ["Laboratorio", "Examen", "Ensayo"].entries()) {
    await userEvent.type(title, text);
    await userEvent.click(screen.getByRole("button", { name: "Añadir" }));
    await waitFor(() => expect(create).toHaveBeenCalledTimes(index + 1));
    await waitFor(() => expect(title).toHaveValue(""));
  }
});
