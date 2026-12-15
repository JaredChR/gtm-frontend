import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { LoginFormContainer } from "./login-form";
import { authService } from "../lib/auth-service";
import { renderWithProviders } from "@/test/test-utils";

const replaceMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: vi.fn() }),
}));

describe("LoginFormContainer", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/auth/login");
  });

  it("muestra mensajes de validacion cuando los campos son invalidos", async () => {
    renderWithProviders(<LoginFormContainer />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /entrar/i }));

    expect(await screen.findByText("Ingresa un correo electrónico válido")).toBeInTheDocument();
    expect(await screen.findByText("La contraseña debe tener al menos 8 caracteres")).toBeInTheDocument();
  });

  it("envia credenciales validas y establece la sesion sin guardar tokens", async () => {
    const loginSpy = vi.spyOn(authService, "login").mockResolvedValue({
      id: "1",
      email: "user@example.com",
      displayName: "Tester",
    });
    renderWithProviders(<LoginFormContainer />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/correo/i), "user@example.com");
    await user.type(screen.getByLabelText(/^contraseña$/i), "strong-pass");
    await user.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() =>
      expect(loginSpy).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "strong-pass",
      }),
    );
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.getItem("gtm_access_token")).toBeNull();
    expect(screen.queryByText("No se pudo iniciar sesión. Intenta de nuevo.")).not.toBeInTheDocument();
    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith("/dashboard"));
  });

  it("redirige al destino interno solicitado y descarta destinos externos", async () => {
    vi.spyOn(authService, "login").mockResolvedValue({
      id: "1",
      email: "user@example.com",
      displayName: "Tester",
    });
    window.history.replaceState({}, "", "/auth/login?redirect=%2Ftareas");
    renderWithProviders(<LoginFormContainer />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/correo/i), "user@example.com");
    await user.type(screen.getByLabelText(/^contraseña$/i), "strong-pass");
    await user.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith("/tareas"));

    replaceMock.mockClear();
    window.history.replaceState({}, "", "/auth/login?redirect=%2F%2Fevil.example");
    await user.clear(screen.getByLabelText(/correo/i));
    await user.clear(screen.getByLabelText(/^contraseña$/i));
    await user.type(screen.getByLabelText(/correo/i), "user@example.com");
    await user.type(screen.getByLabelText(/^contraseña$/i), "strong-pass");
    await user.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith("/dashboard"));
  });

  it("muestra el error devuelto por el servicio y no guarda tokens", async () => {
    vi.spyOn(authService, "login").mockRejectedValue(new Error("Credenciales inválidas"));
    renderWithProviders(<LoginFormContainer />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/correo/i), "user@example.com");
    await user.type(screen.getByLabelText(/^contraseña$/i), "strong-pass");
    await user.click(screen.getByRole("button", { name: /entrar/i }));

    expect(await screen.findByText("Credenciales inválidas")).toBeInTheDocument();
    expect(sessionStorage.length).toBe(0);
  });
});
