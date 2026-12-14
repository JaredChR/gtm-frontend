import { screen, waitFor } from "@testing-library/react";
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
  });

  it("muestra error si el proveedor no es soportado", async () => {
    params = { provider: "twitter" };

    renderWithProviders(<OAuthCallbackPage />);

    expect(await screen.findByText("Proveedor de autenticación no soportado.")).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("muestra error del proveedor si llega en el querystring", async () => {
    searchParams = new URLSearchParams({ error: "access_denied", error_description: "denegado" });

    renderWithProviders(<OAuthCallbackPage />);

    expect(await screen.findByText("denegado")).toBeInTheDocument();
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
