import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { site } from "@/config/site";
import { renderWithProviders } from "@/test/test-utils";
import { LandingPage } from "./landing-page";

describe("LandingPage", () => {
  it("copia solo el identificador de Binance para las donaciones", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LandingPage />);
    const section = screen.getByRole("region", { name: "Donación voluntaria" });
    expect(section).toHaveAttribute("id", "donacion");
    const donation = within(section);
    expect(donation.getByText("557031939")).toBeVisible();
    await user.click(donation.getByRole("button", { name: "Copiar ID de Binance" }));
    expect(await navigator.clipboard.readText()).toBe("557031939");
    expect(donation.getByRole("status")).toHaveTextContent("ID copiado");
  });

  it("enlaza a la vista previa de la agenda", () => {
    renderWithProviders(<LandingPage />);
    const preview = screen.getByRole("figure", { name: /vista previa de la agenda/i });
    expect(screen.getByRole("link", { name: "Ver la agenda" })).toHaveAttribute(
      "href",
      `#${preview.id}`,
    );
  });

  it("presenta ambos repositorios con su descripción y la licencia", () => {
    renderWithProviders(<LandingPage />);

    const section = screen.getByRole("region", { name: "Gratis y de código abierto" });
    const frontend = within(section).getByRole("link", { name: /Frontend/ });
    const backend = within(section).getByRole("link", { name: /Backend/ });

    expect(frontend).toHaveAttribute("href", site.repositories.frontend);
    expect(frontend).toHaveTextContent("Next.js");
    expect(backend).toHaveAttribute("href", site.repositories.backend);
    expect(backend).toHaveTextContent("Spring Boot");
    expect(within(section).getByText(/Licencia MIT/)).toBeInTheDocument();
  });
});
