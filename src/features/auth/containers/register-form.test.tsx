import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { RegisterFormContainer } from "./register-form";
import { authService } from "../lib/auth-service";
import { renderWithProviders } from "@/test/test-utils";
import { useEffect } from "react";

const replaceMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: vi.fn() }),
}));

// Mock Turnstile component to auto-verify
vi.mock("@/shared/components/cloudflare-turnstile", () => ({
  CloudflareTurnstile: ({
    onVerify,
    onExpire,
  }: {
    onVerify: (token: string) => void;
    onExpire: () => void;
  }) => {
    useEffect(() => {
      onVerify("test-turnstile-token");
    }, [onVerify]);
    return (
      <button type="button" onClick={onExpire}>
        Expirar verificación
      </button>
    );
  },
}));

describe("RegisterFormContainer", () => {
  it("distingue la verificación expirada de la aceptación de los términos", async () => {
    renderWithProviders(<RegisterFormContainer />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/nombre de usuario/i), "Usuario");
    await user.type(screen.getByLabelText("Correo electrónico"), "user@example.com");
    await user.type(screen.getByLabelText("Contraseña"), "strong-pass");
    await user.type(screen.getByLabelText("Confirmar contraseña"), "strong-pass");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByText("Expirar verificación"));
    const submit = screen.getByRole("button", { name: "Registrarse" });
    expect(submit).toBeDisabled();
    fireEvent.submit(submit);
    expect(await screen.findByRole("alert")).toHaveTextContent(/verificación de seguridad/i);
  });
  it("asocia el requisito de longitud y ofrece acceso a una cuenta existente", () => {
    renderWithProviders(<RegisterFormContainer />);
    expect(screen.getByLabelText("Contraseña")).toHaveAccessibleDescription(/8 caracteres/);
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute(
      "href",
      "/auth/login",
    );
  });

  it("indica en vivo si la contraseña cumple el mínimo y si la confirmación coincide", async () => {
    renderWithProviders(<RegisterFormContainer />);
    const user = userEvent.setup();
    const hint = screen.getByText("Usa al menos 8 caracteres.").closest("p")!;
    expect(hint).toHaveAttribute("data-met", "false");
    await user.type(screen.getByLabelText("Contraseña"), "strong-pass");
    expect(hint).toHaveAttribute("data-met", "true");
    expect(screen.queryByText("Las contraseñas coinciden.")).toBeNull();
    await user.type(screen.getByLabelText("Confirmar contraseña"), "strong-pass");
    expect(screen.getByText("Las contraseñas coinciden.")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Confirmar contraseña"), "x");
    expect(screen.getByText("Las contraseñas aún no coinciden.")).toBeInTheDocument();
  });

  it("muestra validaciones cuando los campos son invalidos o no coinciden", async () => {
    renderWithProviders(<RegisterFormContainer />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /registrarse/i }));

    expect(
      await screen.findByText("El nombre de usuario debe tener al menos 2 caracteres"),
    ).toBeInTheDocument();
    expect(await screen.findByText("Ingresa un correo electrónico válido")).toBeInTheDocument();
    expect(
      await screen.findAllByText("La contraseña debe tener al menos 8 caracteres"),
    ).toHaveLength(2);
    expect(
      await screen.findByText("Debes aceptar los Términos de Servicio para continuar."),
    ).toBeInTheDocument();
  });

  it("evita enviar si las contraseñas no coinciden", async () => {
    const registerSpy = vi.spyOn(authService, "register").mockResolvedValue({
      id: "1",
      email: "user@example.com",
      displayName: "Tester",
    });
    renderWithProviders(<RegisterFormContainer />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/nombre de usuario/i), "Usuario");
    await user.type(screen.getByLabelText(/^correo electrónico$/i), "user@example.com");
    await user.type(screen.getByLabelText(/^contraseña$/i), "strong-pass");
    await user.type(screen.getByLabelText(/confirmar contraseña/i), "different-pass");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /registrarse/i }));

    expect(await screen.findByText("Las contraseñas no coinciden")).toBeInTheDocument();
    expect(registerSpy).not.toHaveBeenCalled();
  });

  it("envia datos validos y establece la sesion sin tokens en almacenamiento web", async () => {
    const registerSpy = vi.spyOn(authService, "register").mockResolvedValue({
      id: "1",
      email: "user@example.com",
      displayName: "Usuario Seguro",
    });
    renderWithProviders(<RegisterFormContainer />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/nombre de usuario/i), "Usuario Seguro");
    await user.type(screen.getByLabelText(/^correo electrónico$/i), "user@example.com");
    await user.type(screen.getByLabelText(/^contraseña$/i), "strong-pass");
    await user.type(screen.getByLabelText(/confirmar contraseña/i), "strong-pass");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /registrarse/i }));

    await waitFor(() =>
      expect(registerSpy).toHaveBeenCalledWith({
        nombreUsuario: "Usuario Seguro",
        email: "user@example.com",
        password: "strong-pass",
        turnstileToken: "test-turnstile-token",
      }),
    );
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.getItem("gtm_access_token")).toBeNull();
    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith("/dashboard"));
  });

  it("muestra mensaje generico cuando el servicio devuelve un error inesperado", async () => {
    vi.spyOn(authService, "register").mockRejectedValue("unexpected");
    renderWithProviders(<RegisterFormContainer />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/nombre de usuario/i), "Usuario Seguro");
    await user.type(screen.getByLabelText(/^correo electrónico$/i), "user@example.com");
    await user.type(screen.getByLabelText(/^contraseña$/i), "strong-pass");
    await user.type(screen.getByLabelText(/confirmar contraseña/i), "strong-pass");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: /registrarse/i }));

    expect(
      await screen.findByText("No se pudo crear la cuenta. Intenta de nuevo."),
    ).toBeInTheDocument();
  });
});
