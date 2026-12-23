import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { site } from "@/config/site";
import { renderWithProviders } from "@/test/test-utils";
import { PublicPageLayout } from "./public-page-layout";

vi.mock("next/navigation", () => ({ usePathname: () => "/terminos" }));

it("distingue las funciones de los tres pasos y ofrece accesos desde el pie", () => {
  renderWithProviders(<PublicPageLayout>GTM</PublicPageLayout>);
  const footer = screen.getByRole("contentinfo");
  for (const name of ["Español ES", "English EN"]) {
    expect(screen.getByRole("button", { name }).querySelector("img")).toBeInTheDocument();
  }
  for (const area of [screen.getByRole("banner"), footer]) {
    const links = within(area);
    expect(links.getByRole("link", { name: "Funciones" })).toHaveAttribute("href", "/#funciones");
    expect(links.getByRole("link", { name: "En 3 pasos" })).toHaveAttribute("href", "/#como-funciona");
    expect(links.getByRole("link", { name: "Apoyar" })).toHaveAttribute("href", "/#donacion");
  }
  expect(within(footer).getByRole("link", { name: "Ver la agenda" })).toHaveAttribute("href", "/#agenda");
});

it("permite elegir repositorio y volver al botón GitHub con Escape", async () => {
  const user = userEvent.setup();
  renderWithProviders(<PublicPageLayout>GTM</PublicPageLayout>);
  const header = within(screen.getByRole("banner"));
  const github = header.getByRole("button", { name: "GitHub" });
  expect(github).toHaveAttribute("aria-expanded", "false");
  await user.click(github);
  await user.tab();
  const frontend = header.getByRole("link", { name: /Frontend/ });
  expect(frontend).toHaveFocus();
  expect(frontend).toHaveAttribute("href", site.repositories.frontend);
  expect(header.getByRole("link", { name: /Backend/ })).toHaveAttribute("href", site.repositories.backend);
  await user.keyboard("{Escape}");
  expect(github).toHaveFocus();
  expect(github).toHaveAttribute("aria-expanded", "false");
  expect(header.getByRole("link", { name: "Apoyar" })).toHaveAttribute("href", "/#donacion");
});
