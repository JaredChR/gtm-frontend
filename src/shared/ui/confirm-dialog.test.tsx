import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { ConfirmDialog } from "./confirm-dialog";

const props = {
  title: "¿Eliminar esta tarea?",
  description: "No se puede deshacer.",
  confirmLabel: "Eliminar tarea",
  cancelLabel: "Cancelar",
  closeLabel: "Cerrar",
};

describe("ConfirmDialog", () => {
  it("expone un alertdialog con nombre y descripción accesibles", () => {
    render(<ConfirmDialog {...props} open onConfirm={vi.fn()} onCancel={vi.fn()} />);
    const dialog = screen.getByRole("alertdialog", { name: props.title });
    expect(dialog).toHaveAccessibleDescription(props.description);
  });

  it("confirma y cancela mediante botones explícitos", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(<ConfirmDialog {...props} open onConfirm={onConfirm} onCancel={onCancel} />);

    await userEvent.click(screen.getByRole("button", { name: "Eliminar tarea" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it("enfoca la opción segura (cancelar) al abrirse", () => {
    render(<ConfirmDialog {...props} open onConfirm={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();
  });

  it("no renderiza contenido cuando está cerrado", () => {
    render(<ConfirmDialog {...props} open={false} onConfirm={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Eliminar tarea" })).not.toBeInTheDocument();
  });
});
