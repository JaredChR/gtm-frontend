import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { site } from "@/config/site";
import { renderWithProviders } from "@/test/test-utils";
import TermsOfServicePage from "./page";

describe("TermsOfServicePage", () => {
  it("enlaza cada entrada del índice con una sección existente", () => {
    renderWithProviders(<TermsOfServicePage />);

    const toc = screen.getByRole("navigation", { name: "En esta página" });
    const links = within(toc).getAllByRole("link");
    expect(links).toHaveLength(9);

    for (const [index, link] of links.entries()) {
      const id = link.getAttribute("href")?.replace("#", "") ?? "";
      const section = document.getElementById(id);
      expect(section).not.toBeNull();
      expect(link.querySelector("svg")).toBeInTheDocument();
      expect(section?.querySelector("h2 span")).toHaveTextContent(String(index + 1));
      expect(within(section as HTMLElement).getByRole("heading", { level: 2 })).toHaveTextContent(
        link.textContent ?? "",
      );
    }
  });

  it("muestra la fecha de actualización y el correo de contacto del proyecto", () => {
    renderWithProviders(<TermsOfServicePage />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Términos de Servicio");
    expect(document.querySelector("time")).toHaveAttribute("datetime", "2026-12-22");
    expect(screen.getByRole("link", { name: site.contactEmail })).toHaveAttribute(
      "href",
      `mailto:${site.contactEmail}`,
    );
  });
});
