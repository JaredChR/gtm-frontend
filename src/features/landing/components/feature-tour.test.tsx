import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "@/test/test-utils";
import { FeatureTour } from "./feature-tour";

describe("Recorrido de funciones", () => {
  it("muestra una función a la vez y se recorre con flechas", async () => {
    const user = userEvent.setup();
    renderWithProviders(<FeatureTour />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(6);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent(/GTM la coloca en tu día/);

    await user.click(screen.getByRole("tab", { name: "Recordatorios" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent(/avisos dentro de la aplicación/);

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("tab", { name: "Tu cuenta, protegida" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent(/cerrar todas las sesiones/);
    await user.keyboard("{ArrowDown}");
    expect(tabs[0]).toHaveFocus();
    await user.keyboard("{End}");
    expect(tabs[5]).toHaveAttribute("aria-selected", "true");
  });
});
