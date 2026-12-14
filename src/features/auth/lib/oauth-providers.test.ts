import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authService } from "./auth-service";
import {
  isOAuthProvider,
  mapToApiProvider,
  startOAuthFlow,
} from "./oauth-providers";

vi.mock("./auth-service", () => ({
  authService: {
    startOAuth: vi.fn(),
  },
}));

const startOAuthMock = vi.mocked(authService.startOAuth);
const originalLocation = window.location;
const assignMock = vi.fn();

function setMockLocation(origin: string) {
  Object.defineProperty(window, "location", {
    configurable: true,
    writable: true,
    value: {
      href: `${origin}/`,
      origin,
      assign: assignMock,
    } as unknown as Location,
  });
}

beforeEach(() => {
  startOAuthMock.mockReset();
  assignMock.mockReset();
});

afterEach(() => {
  Object.defineProperty(window, "location", {
    configurable: true,
    writable: true,
    value: originalLocation,
  });
});

describe("oauth-providers utils", () => {
  it("valida los proveedores soportados", () => {
    expect(isOAuthProvider("google")).toBe(true);
    expect(isOAuthProvider("github")).toBe(true);
    expect(isOAuthProvider("twitter")).toBe(false);
  });

  it("convierte correctamente el provider al formato de API", () => {
    expect(mapToApiProvider("google")).toBe("GOOGLE");
    expect(mapToApiProvider("github")).toBe("GITHUB");
  });

  it("solicita al backend la URL con state/PKCE y redirige al proveedor", async () => {
    setMockLocation("https://frontend.example.com");
    startOAuthMock.mockResolvedValue({
      authorizationUrl: "https://accounts.google.com/o/oauth2/v2/auth?state=server-state&code_challenge=abc",
    });

    await startOAuthFlow("google");

    expect(startOAuthMock).toHaveBeenCalledWith("GOOGLE");
    expect(assignMock).toHaveBeenCalledWith(
      "https://accounts.google.com/o/oauth2/v2/auth?state=server-state&code_challenge=abc",
    );
    expect(sessionStorage.length).toBe(0);
  });

  it("falla si el backend no devuelve URL de autorización", async () => {
    setMockLocation("https://frontend.example.com");
    startOAuthMock.mockResolvedValue({ authorizationUrl: "" });

    await expect(startOAuthFlow("github")).rejects.toThrow("No se pudo iniciar");
    expect(assignMock).not.toHaveBeenCalled();
  });
});
