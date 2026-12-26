import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OAuthCallbackPage from "./page";
import { routes } from "@/config/routes";
import { authService } from "@/features/auth/lib/auth-service";
import { renderWithProviders } from "@/test/test-utils";

const replaceMock = vi.fn();
const pushMock = vi.fn();
let searchParams: URLSearchParams;
let params: { provider: string | string[] };

vi.mock("next/navigation", () => ({
  useParams: () => params,
  useRouter: () => ({ replace: replaceMock, push: pushMock }),
  useSearchParams: () => searchParams,
}));

describe("OAuthCallbackPage", () => {
  beforeEach(() => {
    params = { provider: "google" };
    searchParams = new URLSearchParams();
    replaceMock.mockReset();
    pushMock.mockReset();
    sessionStorage.clear();
    vi.restoreAllMocks();
    vi.spyOn(authService, "getSession").mockResolvedValue(null);
  });

  const cuenta = { id: "1", email: "user@example.com", displayName: "Tester" };

  it("con sesión abierta conecta el proveedor y vuelve al perfil", async () => {
    searchParams = new URLSearchParams({ code: "auth-code", state: "state-123" });
    vi.spyOn(authService, "getSession").mockResolvedValue(cuenta);
    vi.spyOn(authService, "completeOAuth").mockResolvedValue(cuenta);

    renderWithProviders(<OAuthCallbackPage />);

    expect(await screen.findByRole("heading", { level: 1, name: "Cuenta conectada" })).toBeInTheDocument();
    expect(replaceMock).toHaveBeenCalledWith(routes.protected.profile);
    expect(replaceMock).not.toHaveBeenCalledWith(routes.protected.dashboard);
    expect(sessionStorage.length).toBe(0);
  });

  it("si falla la conexión, reintenta la vinculación y ofrece volver al perfil", async () => {
    searchParams = new URLSearchParams({ code: "auth-code", state: "state-123" });
    vi.spyOn(authService, "getSession").mockResolvedValue(cuenta);
    vi.spyOn(authService, "completeOAuth").mockRejectedValue(new Error("caído"));
    const link = vi.spyOn(authService, "startOAuthLink").mockRejectedValue(new Error("caído"));
    const login = vi.spyOn(authService, "startOAuth");

    renderWithProviders(<OAuthCallbackPage />);

    expect(await screen.findByRole("link", { name: "Volver al perfil" })).toHaveAttribute(
      "href",
      routes.protected.profile,
    );
    expect(screen.queryByRole("link", { name: "Ir al login" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    await waitFor(() => expect(link).toHaveBeenCalledWith("GOOGLE"));
    expect(login).not.toHaveBeenCalled();
  });

  it("muestra error si el proveedor no es soportado", async () => {
    params = { provider: "twitter" };

    renderWithProviders(<OAuthCallbackPage />);

    expect(await screen.findByText("Proveedor de autenticación no soportado.")).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("no presenta como propio el texto que llega en el enlace", async () => {
    searchParams = new URLSearchParams({ error: "access_denied", error_description: "Llama al 555" });

    renderWithProviders(<OAuthCallbackPage />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/cancel/i);
    expect(screen.queryByText(/555/)).not.toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("detiene el flujo si falta el state", async () => {
    searchParams = new URLSearchParams({ code: "abc" });

    renderWithProviders(<OAuthCallbackPage />);

    expect(
      await screen.findByText("La respuesta OAuth no incluye un estado válido. Inicia el proceso otra vez."),
    ).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("muestra una carga accesible mientras valida el código con el proveedor", async () => {
    searchParams = new URLSearchParams({ code: "auth-code", state: "state-123" });
    let resolveExchange: (user: { id: string; email: string; displayName: string }) => void = () => {};
    const pending = new Promise<{ id: string; email: string; displayName: string }>((resolve) => {
      resolveExchange = resolve;
    });
    vi.spyOn(authService, "completeOAuth").mockReturnValue(pending);

    renderWithProviders(<OAuthCallbackPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Conectando con Google" }),
    ).toBeInTheDocument();
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveTextContent("Comprobando tu acceso…");
    resolveExchange({ id: "1", email: "user@example.com", displayName: "Tester" });
    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith(routes.protected.dashboard));
  });

  it("envía código y state al backend y redirige al dashboard sin guardar tokens", async () => {
    searchParams = new URLSearchParams({ code: "auth-code", state: "state-123" });
    const completeSpy = vi.spyOn(authService, "completeOAuth").mockResolvedValue({
      id: "1",
      email: "user@example.com",
      displayName: "Tester",
    });

    renderWithProviders(<OAuthCallbackPage />);

    await waitFor(() =>
      expect(completeSpy).toHaveBeenCalledWith("GOOGLE", "auth-code", "state-123"),
    );
    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith(routes.protected.dashboard));
    expect(localStorage.getItem("gtm_access_token")).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });
});
