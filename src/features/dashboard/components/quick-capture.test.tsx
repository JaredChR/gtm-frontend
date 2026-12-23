import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { renderWithProviders } from "@/test/test-utils";
import { QuickCapture } from "./quick-capture";

const create = vi.hoisted(() => vi.fn());
vi.mock("@/features/tasks/lib/task-service", () => ({ taskService: { create } }));
vi.mock("@/features/auth/lib/auth-service", () => ({ authService: { getSession: vi.fn().mockResolvedValue(null) } }));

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
