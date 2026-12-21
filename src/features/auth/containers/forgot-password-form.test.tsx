import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { ApiClientError } from "@/lib/api-client";
import { renderWithProviders } from "@/test/test-utils";
import { authService } from "../lib/auth-service";
import { ForgotPasswordFormContainer } from "./forgot-password-form";

describe("Recuperación de contraseña", () => {
  it("asocia el error al correo y deja el foco en el campo sin enviar la solicitud", async () => {
    const request = vi.spyOn(authService, "requestPasswordReset").mockResolvedValue();
    const user = userEvent.setup();
    renderWithProviders(<ForgotPasswordFormContainer />);
    const email = screen.getByRole("textbox", { name: "Correo electrónico" });
    await user.type(email, "incompleto");
    await user.click(screen.getByRole("button", { name: /enviar/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Ingresa un correo electrónico válido",
    );
    expect(email).toHaveAccessibleDescription("Ingresa un correo electrónico válido");
    expect(email).toBeInvalid();
    expect(email).toHaveFocus();
    expect(request).not.toHaveBeenCalled();
  });

  it("bloquea envíos repetidos, confirma sin identificar la cuenta y permite corregir el correo", async () => {
    const pending = Promise.withResolvers<void>();
    const request = vi.spyOn(authService, "requestPasswordReset").mockReturnValue(pending.promise);
    const user = userEvent.setup();
    renderWithProviders(<ForgotPasswordFormContainer />);
    await user.type(screen.getByRole("textbox"), "estudiante@example.com{Enter}");
    expect(await screen.findByRole("button", { name: /enviando/i })).toBeDisabled();
    expect(request).toHaveBeenCalledWith("estudiante@example.com");
    pending.resolve();
    expect(await screen.findByRole("heading", { name: "Revisa tu correo" })).toHaveFocus();
    expect(screen.getByText(/si existe una cuenta/i)).toBeVisible();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al inicio de sesión" })).toHaveAttribute(
      "href",
      "/auth/login",
    );
    await user.click(screen.getByRole("button", { name: "Usar otro correo" }));
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("explica los errores en inglés sin mostrar detalles internos y permite reintentar", async () => {
    localStorage.setItem("gtm_lang", "en");
    vi.spyOn(authService, "requestPasswordReset")
      .mockRejectedValueOnce(new ApiClientError("internal", 429))
      .mockRejectedValueOnce(new Error("internal"))
      .mockResolvedValueOnce();
    const user = userEvent.setup();
    renderWithProviders(<ForgotPasswordFormContainer />);
    await user.type(screen.getByRole("textbox", { name: "Email" }), "test@example.com");
    const send = screen.getByRole("button", { name: "Send reset link" });
    await user.click(send);
    expect(await screen.findByRole("alert")).toHaveTextContent(/too many requests/i);
    await user.click(send);
    expect(await screen.findByRole("alert")).toHaveTextContent(/try again/i);
    expect(screen.queryByText(/internal/)).not.toBeInTheDocument();
    await user.click(send);
    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeVisible();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
