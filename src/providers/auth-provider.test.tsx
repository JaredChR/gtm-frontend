import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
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

const otherUser: UserProfile = {
  id: "8",
  email: "otra@example.com",
  displayName: "Otra",
  roles: ["USER"],
};

let queryClient: QueryClient;

function wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  queryClient = new QueryClient();
});

describe("AuthProvider - aislamiento de caché entre cuentas", () => {
  it("logout elimina los datos privados cacheados", async () => {
    vi.spyOn(authService, "getSession").mockResolvedValue(loggedUser);
    vi.spyOn(authService, "logout").mockResolvedValue();
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    queryClient.setQueryData(["tareas", {}], [{ id: "1", title: "Privada" }]);
    await act(() => result.current.logout());

    expect(queryClient.getQueryData(["tareas", {}])).toBeUndefined();
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
  });

  it("logout limpia la caché aunque el backend falle", async () => {
    vi.spyOn(authService, "getSession").mockResolvedValue(loggedUser);
    vi.spyOn(authService, "logout").mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    queryClient.setQueryData(["perfil"], loggedUser);
    await act(() => result.current.logout());

    expect(queryClient.getQueryData(["perfil"])).toBeUndefined();
  });

  it("iniciar sesión con otra cuenta descarta la caché de la anterior", async () => {
    vi.spyOn(authService, "getSession").mockResolvedValue(loggedUser);
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.session.user).toEqual(loggedUser));

    queryClient.setQueryData(["tareas", {}], [{ id: "1", title: "De la cuenta 7" }]);
    act(() => result.current.setSession(otherUser));

    expect(queryClient.getQueryData(["tareas", {}])).toBeUndefined();
  });

  it("actualizar el perfil de la misma cuenta conserva la caché", async () => {
    vi.spyOn(authService, "getSession").mockResolvedValue(loggedUser);
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.session.user).toEqual(loggedUser));

    queryClient.setQueryData(["tareas", {}], [{ id: "1" }]);
    act(() => result.current.updateUser({ ...loggedUser, displayName: "Nuevo" }));

    expect(queryClient.getQueryData(["tareas", {}])).toEqual([{ id: "1" }]);
  });
});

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
