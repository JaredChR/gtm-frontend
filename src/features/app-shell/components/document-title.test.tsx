import { waitFor } from "@testing-library/react";
import { vi } from "vitest";
import { renderWithProviders } from "@/test/test-utils";
import { DocumentTitle } from "./document-title";

const { pathname } = vi.hoisted(() => ({ pathname: { current: "/tareas" } }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));
vi.mock("@/features/auth/lib/auth-service", () => ({
  authService: { getSession: vi.fn().mockRejectedValue(new Error("anon")), logout: vi.fn() },
}));

describe("DocumentTitle", () => {
  it("titula la vista en el idioma elegido", async () => {
    localStorage.setItem("gtm_lang", "en");
    pathname.current = "/tareas";
    renderWithProviders(<DocumentTitle />);
    await waitFor(() => expect(document.title).toBe("My tasks — GTM"));
  });

  it("usa un título propio para el detalle de una tarea", async () => {
    pathname.current = "/tareas/42";
    renderWithProviders(<DocumentTitle />);
    await waitFor(() => expect(document.title).toBe("Detalle de tarea — GTM"));
  });
});
