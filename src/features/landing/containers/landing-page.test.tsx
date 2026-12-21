import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { site } from "@/config/site";
import { renderWithProviders } from "@/test/test-utils";
import { LandingPage } from "./landing-page";

describe("LandingPage", () => {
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
