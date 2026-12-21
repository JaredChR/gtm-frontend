import { screen } from "@testing-library/react";
import { vi } from "vitest";
import { authService } from "@/features/auth/lib/auth-service";
import { renderWithProviders } from "@/test/test-utils";
import { SessionGuard } from "./session-guard";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

describe("SessionGuard", () => {
  it("muestra una pantalla de carga de la agenda mientras comprueba la sesión", async () => {
    vi.spyOn(authService, "getSession").mockReturnValue(new Promise(() => {}));
    renderWithProviders(
      <SessionGuard>
        <p>Contenido privado</p>
      </SessionGuard>,
    );

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Comprobando tu sesión…");
    expect(screen.getByText("Agenda de estudio")).toBeInTheDocument();
    expect(screen.queryByText("Contenido privado")).not.toBeInTheDocument();
  });

  it("explica el fallo de conexión y permite reintentar sin mostrar el área privada", async () => {
    vi.spyOn(authService, "getSession").mockRejectedValue(new Error("offline"));
    renderWithProviders(
      <SessionGuard>
        <p>Contenido privado</p>
      </SessionGuard>,
    );

    expect(
      await screen.findByText(
        "No pudimos comprobar tu sesión. Revisa tu conexión y vuelve a intentarlo.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeEnabled();
    expect(screen.queryByText("Contenido privado")).not.toBeInTheDocument();
  });
});
