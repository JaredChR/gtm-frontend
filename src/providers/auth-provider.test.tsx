import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { vi } from "vitest";
import { AuthProvider, useAuth } from "./auth-provider";
import { apiClient } from "@/lib/api-client";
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

  it("si no se pudo cerrar la sesión, lo comunica y no finge que está cerrada", async () => {
    vi.spyOn(authService, "getSession").mockResolvedValue(loggedUser);
    vi.spyOn(authService, "logout").mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));

    await expect(act(() => result.current.logout())).rejects.toThrow("offline");

    expect(result.current.isAuthenticated).toBe(true);
  });

  it("limpia la caché aunque el backend falle si la sesión ya estaba revocada", async () => {
    vi.spyOn(authService, "getSession").mockResolvedValue(loggedUser);
    vi.spyOn(authService, "logout").mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    queryClient.setQueryData(["perfil"], loggedUser);
    await act(() => result.current.logout("closed"));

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

describe("AuthProvider - fin de la sesión", () => {
  const respond = (status: number) =>
    new Response(JSON.stringify({ message: "x" }), { status, headers: { "content-type": "application/json" } });

  afterEach(() => vi.unstubAllGlobals());

  async function pollWithRefresh(status: number) {
    document.cookie = "XSRF-TOKEN=csrf; path=/";
    vi.spyOn(authService, "getSession").mockResolvedValue(loggedUser);
    vi.stubGlobal("fetch", vi.fn(async (url: string) => respond(url.endsWith("/auth/refresh") ? status : 401)));
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
    queryClient.setQueryData(["tareas"], [{ id: "1" }]);
    await act(() => apiClient("/recordatorios").catch(() => {}));
    return result;
  }

  it("al rechazarse la renovación descarta los datos y exige volver a entrar", async () => {
    const result = await pollWithRefresh(401);

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.sessionCheck).toBe("unauthorized");
    expect(queryClient.getQueryData(["tareas"])).toBeUndefined();
  });

  it.each([429, 503])("un %i al renovar no cierra la sesión", async (status) => {
    const result = await pollWithRefresh(status);

    expect(result.current.isAuthenticated).toBe(true);
    expect(queryClient.getQueryData(["tareas"])).toEqual([{ id: "1" }]);
  });
});

describe("AuthProvider - otras pestañas", () => {
  const channels: FakeChannel[] = [];
  class FakeChannel {
    onmessage: ((event: { data: string | null }) => void) | null = null;
    postMessage = vi.fn();
    close = vi.fn();
    constructor() {
      channels.push(this);
    }
  }

  beforeEach(() => {
    channels.length = 0;
    vi.stubGlobal("BroadcastChannel", FakeChannel);
    vi.spyOn(authService, "getSession").mockResolvedValue(loggedUser);
  });
  afterEach(() => vi.unstubAllGlobals());

  async function openTab() {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
    return { result, channel: channels.at(-1)! };
  }

  it("deja de mostrar la cuenta cuando otra pestaña cierra la sesión", async () => {
    const { result, channel } = await openTab();
    act(() => channel.onmessage?.({ data: null }));
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.sessionCheck).toBe("unauthorized");
  });

  it("descarta un perfil tardío si ya cambió la cuenta o se cerró la sesión", async () => {
    const { result, channel } = await openTab();
    act(() => result.current.setSession(otherUser));
    act(() => result.current.updateUser(loggedUser));
    expect(result.current.session.user).toEqual(otherUser);
    act(() => channel.onmessage?.({ data: null }));
    act(() => result.current.updateUser(otherUser));
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("ignora la comprobación inicial que llega tras el cierre en otra pestaña", async () => {
    const pending = Promise.withResolvers<UserProfile>();
    vi.spyOn(authService, "getSession").mockReturnValue(pending.promise);
    const { result } = renderHook(() => useAuth(), { wrapper });
    act(() => channels.at(-1)!.onmessage?.({ data: null }));
    await act(async () => pending.resolve(loggedUser));
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  it("deja de mostrar la cuenta cuando otra pestaña entra con una distinta", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {}); // jsdom no implementa reload
    const { result, channel } = await openTab();
    act(() => channel.onmessage?.({ data: otherUser.id }));
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("no hace nada si la otra pestaña entra con la misma cuenta y avisa de sus cambios", async () => {
    vi.spyOn(authService, "logout").mockResolvedValue();
    const { result, channel } = await openTab();
    act(() => channel.onmessage?.({ data: loggedUser.id }));
    expect(result.current.isAuthenticated).toBe(true);

    act(() => result.current.setSession(otherUser));
    await act(() => result.current.logout());
    expect(channel.postMessage.mock.calls).toEqual([[otherUser.id], [null]]);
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
