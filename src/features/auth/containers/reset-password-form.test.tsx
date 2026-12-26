import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { ResetPasswordForm } from "./reset-password-form";
import { authService } from "../lib/auth-service";
import { renderWithProviders } from "@/test/test-utils";

describe("ResetPasswordForm", () => {
  it("muestra error accesible si el enlace no tiene token", () => {
    renderWithProviders(<ResetPasswordForm token="" />);

    expect(
      screen.getByText("El enlace de recuperación no es válido o está incompleto."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /guardar contraseña/i })).toBeDisabled();
  });

  it("valida que las contraseñas coincidan antes de enviar", async () => {
    const resetSpy = vi.spyOn(authService, "resetPassword");
    renderWithProviders(<ResetPasswordForm token="token-valido" />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/nueva contraseña/i), "PasswordSegura1!");
    await user.type(screen.getByLabelText(/confirmar contraseña/i), "PasswordSegura2!");
    await user.click(screen.getByRole("button", { name: /guardar contraseña/i }));

    expect(await screen.findByText("Las contraseñas no coinciden")).toBeInTheDocument();
    expect(resetSpy).not.toHaveBeenCalled();
  });

  it("envía el token y la nueva contraseña al servicio", async () => {
    const resetSpy = vi.spyOn(authService, "resetPassword").mockResolvedValue();
    vi.spyOn(authService, "getSession").mockResolvedValue({
      id: "7", email: "usuario@example.com", displayName: "Usuario", roles: ["USER"],
    });
    const logout = vi.spyOn(authService, "logout").mockResolvedValue();
    renderWithProviders(<ResetPasswordForm token="token-valido" />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/nueva contraseña/i), "PasswordSegura1!");
    await user.type(screen.getByLabelText(/confirmar contraseña/i), "PasswordSegura1!");
    await user.click(screen.getByRole("button", { name: /guardar contraseña/i }));

    await waitFor(() =>
      expect(resetSpy).toHaveBeenCalledWith("token-valido", "PasswordSegura1!"),
    );
    expect(
      await screen.findByText(/^Contraseña actualizada\. Ya puedes iniciar sesión\./),
    ).toBeInTheDocument();
    expect(logout).toHaveBeenCalledOnce();
  });
});
