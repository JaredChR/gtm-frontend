import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { vi } from "vitest";
import { AuthProvider, useAuth } from "./auth-provider";
import { authService } from "@/features/auth/lib/auth-service";
import type { UserProfile } from "@/types/user";

const loggedUser: UserProfile = {
  id: "7",
  email: "estudiante@example.com",
  displayName: "Estudiante",
  roles: ["USER"],
};

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe("AuthProvider", () => {
  it("una restauración inicial tardía no sobrescribe una sesión recién iniciada", async () => {
    let resolveSession: (user: UserProfile | null) => void = () => {};
    const pendingSession = new Promise<UserProfile | null>((resolve) => {
      resolveSession = resolve;
    });
    vi.spyOn(authService, "getSession").mockReturnValue(pendingSession);

    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.isLoading).toBe(true);

    act(() => result.current.setSession(loggedUser));
    expect(result.current.isAuthenticated).toBe(true);

    await act(async () => {
      resolveSession(null);
      await pendingSession;
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.session.user).toEqual(loggedUser);
  });

  it("restaura la sesión del backend cuando no hubo login durante la carga", async () => {
    vi.spyOn(authService, "getSession").mockResolvedValue(loggedUser);
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.session.user).toEqual(loggedUser));
    expect(result.current.isLoading).toBe(false);
  });
});
