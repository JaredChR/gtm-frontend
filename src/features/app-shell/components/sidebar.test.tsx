import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { renderWithProviders } from "@/test/test-utils";
import { Sidebar } from "./sidebar";

const { getSessionMock, logoutMock, replaceMock, labelsMock, statsMock, pathname } = vi.hoisted(() => ({
  getSessionMock: vi.fn(),
  logoutMock: vi.fn(),
  replaceMock: vi.fn(),
  labelsMock: vi.fn(),
  statsMock: vi.fn(),
  pathname: { current: "/tareas" },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => pathname.current,
  useRouter: () => ({ replace: replaceMock, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/features/tasks/lib/task-service", () => ({
  taskService: { getStats: statsMock },
}));
vi.mock("@/features/auth/lib/auth-service", () => ({
  authService: { getSession: getSessionMock, logout: logoutMock },
}));
vi.mock("@/features/labels/lib/label-service", () => ({
  labelService: { list: labelsMock },
}));

const user = { id: "1", email: "sofia@example.com", displayName: "Sofía Ramírez", roles: ["USER"] };

describe("Sidebar", () => {
  beforeEach(() => {
    pathname.current = "/tareas";
    labelsMock.mockResolvedValue([{ id: "4", name: "Física", color: "#11684B" }]);
    logoutMock.mockResolvedValue(undefined);
    statsMock.mockResolvedValue({ pendientes: 7, completadas: 2, canceladas: 0, total: 9 });
  });

  it("muestra la cuenta como acceso al perfil y lo marca como activo en /perfil", async () => {
    pathname.current = "/perfil";
    getSessionMock.mockResolvedValue(user);
    renderWithProviders(<Sidebar />);

    const profile = await screen.findByRole("link", { name: /Perfil y seguridad/ });
    expect(profile).toHaveAttribute("href", "/perfil");
    expect(profile).toHaveAttribute("aria-current", "page");
    await waitFor(() => expect(profile).toHaveTextContent("Sofía Ramírez"));
  });

  it("describe las tareas pendientes en «Mis tareas» sin cambiar su nombre", async () => {
    getSessionMock.mockResolvedValue(user);
    renderWithProviders(<Sidebar />);

    const tasks = screen.getByRole("link", { name: "Mis tareas" });
    await waitFor(() => expect(tasks).toHaveAccessibleDescription("7 pendientes"));
  });

  it("ofrece gestionar las materias desde su encabezado", async () => {
    getSessionMock.mockResolvedValue(user);
    renderWithProviders(<Sidebar />);

    expect(await screen.findByRole("link", { name: "Gestionar materias" })).toHaveAttribute(
      "href",
      "/etiquetas",
    );
  });

  it("marca la sección activa y enlaza las materias al listado filtrado", async () => {
    getSessionMock.mockResolvedValue(user);
    renderWithProviders(<Sidebar />);

    expect(screen.getByRole("link", { name: "Mis tareas" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Hoy" })).not.toHaveAttribute("aria-current");
    expect(await screen.findByRole("link", { name: "Física" })).toHaveAttribute("href", "/tareas?etiqueta=4");
  });

  it("solo muestra el estado del sistema a administradores", async () => {
    getSessionMock.mockResolvedValue(user);
    const { unmount } = renderWithProviders(<Sidebar />);
    expect(await screen.findByText("sofia@example.com")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Estado del sistema" })).not.toBeInTheDocument();
    unmount();

    getSessionMock.mockResolvedValue({ ...user, roles: ["ADMIN"] });
    renderWithProviders(<Sidebar />);
    expect(await screen.findByRole("link", { name: "Estado del sistema" })).toBeInTheDocument();
  });

  it("cierra la sesión y vuelve al inicio de sesión", async () => {
    getSessionMock.mockResolvedValue(user);
    renderWithProviders(<Sidebar />);
    await screen.findByText("sofia@example.com");

    await userEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));

    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith("/auth/login"));
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});
