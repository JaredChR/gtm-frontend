import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { ApiClientError } from "@/lib/api-client";
import { renderWithProviders } from "@/test/test-utils";
import { ProfileSummaryContainer } from "./profile-summary-container";

const mocks = vi.hoisted(() => ({
  getProfile: vi.fn(),
  updateProfile: vi.fn(),
  changePassword: vi.fn(),
  listSessions: vi.fn(),
  revokeSession: vi.fn(),
  revokeSessions: vi.fn(),
  revokeAllSessions: vi.fn(),
  deleteAccount: vi.fn(),
  logout: vi.fn(),
  replace: vi.fn(),
  listLinkedProviders: vi.fn(),
  startOAuthLink: vi.fn(),
  unlinkProvider: vi.fn(),
}));

vi.mock("../lib/profile-service", () => ({
  profileService: {
    getProfile: mocks.getProfile,
    updateProfile: mocks.updateProfile,
    changePassword: mocks.changePassword,
    listSessions: mocks.listSessions,
    revokeSession: mocks.revokeSession,
    revokeSessions: mocks.revokeSessions,
    revokeAllSessions: mocks.revokeAllSessions,
  },
}));
vi.mock("@/features/auth/lib/auth-service", () => ({
  authService: {
    getSession: vi.fn(async () => profile),
    logout: mocks.logout,
    deleteAccount: mocks.deleteAccount,
    listLinkedProviders: mocks.listLinkedProviders,
    startOAuthLink: mocks.startOAuthLink,
    unlinkProvider: mocks.unlinkProvider,
  },
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace, push: vi.fn(), refresh: vi.fn() }),
}));

const profile = {
  id: "1",
  email: "ana@example.com",
  displayName: "Ana Rodríguez",
  timezone: "America/Costa_Rica",
  roles: ["USER"],
};

const sessions = [
  { id: 7, creadaEn: "2026-12-01T10:00:00Z", expiraEn: "2027-01-01T10:00:00Z", actual: false },
  { id: 9, creadaEn: "2026-12-20T17:00:00Z", expiraEn: "2027-01-19T17:00:00Z", actual: true },
];

describe("ProfileSummaryContainer", () => {
  beforeEach(() => {
    mocks.getProfile.mockResolvedValue(profile);
    mocks.listSessions.mockResolvedValue(sessions);
    mocks.updateProfile.mockImplementation(async (input) => ({ ...profile, ...input }));
    mocks.revokeSession.mockResolvedValue(undefined);
    mocks.revokeSessions.mockResolvedValue(undefined);
    mocks.changePassword.mockResolvedValue(undefined);
    mocks.deleteAccount.mockResolvedValue(undefined);
    mocks.logout.mockResolvedValue(undefined);
    mocks.listLinkedProviders.mockResolvedValue([]);
    mocks.startOAuthLink.mockReset().mockResolvedValue({ authorizationUrl: "#proveedor" });
  });

  it("muestra qué proveedores están conectados y permite conectar el resto", async () => {
    mocks.listLinkedProviders.mockResolvedValue(["GITHUB"]);
    renderWithProviders(<ProfileSummaryContainer />);

    const list = await screen.findByRole("list", { name: "Proveedores de acceso" });
    const [google, github] = within(list).getAllByRole("listitem");
    expect(within(github).getByText("Conectada")).toBeInTheDocument();
    expect(within(github).queryByRole("button", { name: "Conectar GitHub" })).not.toBeInTheDocument();
    await userEvent.click(within(google).getByRole("button", { name: "Conectar Google" }));

    await waitFor(() => expect(mocks.startOAuthLink).toHaveBeenCalledWith("GOOGLE"));
  });

  it("avisa si no puede iniciar la conexión y deja reintentar", async () => {
    mocks.startOAuthLink.mockRejectedValue(new Error("caído"));
    renderWithProviders(<ProfileSummaryContainer />);
    const connect = await screen.findByRole("button", { name: "Conectar GitHub" });
    await userEvent.click(connect);

    expect(await screen.findByText("No se pudo iniciar el flujo OAuth. Intenta de nuevo.")).toBeInTheDocument();
    expect(connect).toBeEnabled();
  });

  it("desconecta un proveedor tras confirmarlo y lleva el foco al aviso", async () => {
    mocks.listLinkedProviders.mockResolvedValue(["GITHUB"]);
    mocks.unlinkProvider.mockImplementation(async () => {
      mocks.listLinkedProviders.mockResolvedValue([]);
    });
    renderWithProviders(<ProfileSummaryContainer />);

    await userEvent.click(await screen.findByRole("button", { name: "Desconectar GitHub" }));
    expect(mocks.unlinkProvider).not.toHaveBeenCalled();
    const dialog = screen.getByRole("alertdialog", { name: "¿Desconectar GitHub?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Desconectar" }));

    const notice = await screen.findByText("GitHub ya no da acceso a tu cuenta.");
    expect(mocks.unlinkProvider).toHaveBeenCalledWith("GITHUB");
    expect(await screen.findByRole("button", { name: "Conectar GitHub" })).toBeInTheDocument();
    await waitFor(() => expect(document.activeElement).toContainElement(notice));
  });

  it("ofrece reintentar si no cargan las cuentas conectadas", async () => {
    mocks.listLinkedProviders.mockRejectedValueOnce(new Error("caído"));
    renderWithProviders(<ProfileSummaryContainer />);

    expect(await screen.findByText("No pudimos cargar tus cuentas conectadas.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("button", { name: "Conectar Google" })).toBeInTheDocument();
  });

  it("muestra título, ficha de identidad y secciones sin datos técnicos", async () => {
    renderWithProviders(<ProfileSummaryContainer />);

    expect(screen.getByRole("heading", { level: 1, name: "Perfil y seguridad" })).toBeInTheDocument();
    expect(await screen.findByText("ana@example.com")).toBeInTheDocument();
    expect(screen.getByText("Ana Rodríguez")).toBeInTheDocument();
    expect(screen.getByText(/^\d{2}:\d{2} en Costa Rica$/)).toBeInTheDocument();
    const index = screen.getByRole("navigation", { name: "Secciones del perfil" });
    for (const name of ["Datos personales", "Contraseña", "Cuentas conectadas", "Sesiones activas", "Eliminar cuenta"]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
      const target = within(index).getByRole("link", { name }).getAttribute("href")!.slice(1);
      expect(screen.getByRole("region", { name })).toHaveAttribute("id", target);
    }
    expect(screen.queryByText(/roles/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/IANA/)).not.toBeInTheDocument();
  });

  it("ofrece zonas con nombre legible y solo guarda cuando hay cambios", async () => {
    renderWithProviders(<ProfileSummaryContainer />);
    const save = await screen.findByRole("button", { name: "Guardar cambios" });
    expect(save).toBeDisabled();

    const timezone = screen.getByLabelText("Zona horaria");
    const madrid = within(timezone).getByRole("option", { name: /^Madrid · \d{2}:\d{2}$/ });
    expect(madrid).toHaveValue("Europe/Madrid");

    await userEvent.clear(screen.getByLabelText("Nombre visible"));
    await userEvent.type(screen.getByLabelText("Nombre visible"), "Ana R.");
    await userEvent.selectOptions(timezone, "Europe/Madrid");
    expect(save).toBeEnabled();
    await userEvent.click(save);

    expect(mocks.updateProfile).toHaveBeenCalledWith({ displayName: "Ana R.", timezone: "Europe/Madrid" });
    expect(await screen.findByText("Perfil actualizado correctamente.")).toBeInTheDocument();
    expect(save).toBeDisabled();
  });

  it("valida el nombre con un error asociado al campo", async () => {
    renderWithProviders(<ProfileSummaryContainer />);
    const name = await screen.findByLabelText("Nombre visible");
    await userEvent.clear(name);
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Escribe un nombre de 1 a 120 caracteres.")).toBeInTheDocument();
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription(/1 a 120/);
    expect(mocks.updateProfile).not.toHaveBeenCalled();
  });

  it("cambia la contraseña con mostrar/ocultar, requisitos y cierre de sesión", async () => {
    renderWithProviders(<ProfileSummaryContainer />);
    const current = await screen.findByLabelText("Contraseña actual");
    expect(screen.getAllByRole("button", { name: "Mostrar contraseña" }).length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText(/cerraremos tu cuenta en todos los dispositivos/)).toBeInTheDocument();

    await userEvent.type(current, "Actual123!");
    await userEvent.type(screen.getByLabelText("Nueva contraseña"), "NuevaClave2!");
    await userEvent.type(screen.getByLabelText("Repite la nueva contraseña"), "NuevaClave2!");
    const requirements = screen.getByRole("list", { name: "Requisitos de la nueva contraseña" });
    expect(within(requirements).getAllByText("(cumplido)")).toHaveLength(3);

    await userEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" }));

    expect(mocks.changePassword).toHaveBeenCalledWith("Actual123!", "NuevaClave2!");
    expect(await screen.findByText("Contraseña actualizada. Inicia sesión nuevamente.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al inicio de sesión" })).toHaveAttribute("href", "/auth/login");
    expect(mocks.logout).toHaveBeenCalled();
  });

  it("lista sesiones con la actual destacada y confirma antes de cerrar otra", async () => {
    renderWithProviders(<ProfileSummaryContainer />);
    const list = await screen.findByRole("list", { name: "Sesiones abiertas" });
    const items = within(list).getAllByRole("listitem");
    expect(within(items[0]).getByText("Este dispositivo")).toBeInTheDocument();

    await userEvent.click(within(items[1]).getByRole("button", { name: /Cerrar la sesión iniciada el/ }));
    const dialog = screen.getByRole("alertdialog", { name: "¿Cerrar esta sesión?" });
    expect(mocks.revokeSession).not.toHaveBeenCalled();
    await userEvent.click(within(dialog).getByRole("button", { name: "Cerrar sesión" }));

    await waitFor(() => expect(mocks.revokeSession).toHaveBeenCalledWith(7));
    expect(await screen.findByText("Sesión cerrada.")).toBeInTheDocument();
  });

  it("cierra las demás sesiones sin tocar la actual", async () => {
    renderWithProviders(<ProfileSummaryContainer />);
    await userEvent.click(await screen.findByRole("button", { name: "Cerrar las demás" }));
    const dialog = screen.getByRole("alertdialog", { name: "¿Cerrar las demás sesiones?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Cerrar las demás" }));

    await waitFor(() => expect(mocks.revokeSessions).toHaveBeenCalledWith([7]));
    expect(mocks.logout).not.toHaveBeenCalled();
  });

  it("elimina la cuenta desde un diálogo que exige contraseña y confirmación", async () => {
    renderWithProviders(<ProfileSummaryContainer />);
    expect(screen.queryByLabelText("Confirmo que deseo eliminar mi cuenta permanentemente")).not.toBeInTheDocument();

    await userEvent.click(await screen.findByRole("button", { name: "Eliminar cuenta" }));
    const dialog = screen.getByRole("alertdialog", { name: "¿Eliminar tu cuenta para siempre?" });
    const submit = within(dialog).getByRole("button", { name: "Eliminar cuenta para siempre" });

    await userEvent.click(submit);
    expect(await within(dialog).findByText(/marca la confirmación/)).toBeInTheDocument();
    expect(mocks.deleteAccount).not.toHaveBeenCalled();

    await userEvent.type(within(dialog).getByLabelText("Contraseña actual"), "Actual123!");
    await userEvent.click(within(dialog).getByLabelText("Confirmo que deseo eliminar mi cuenta permanentemente"));
    await userEvent.click(submit);

    await waitFor(() => expect(mocks.deleteAccount).toHaveBeenCalledWith("Actual123!"));
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/"));
  });

  it("no muestra mensajes internos del servidor al fallar el guardado del perfil", async () => {
    mocks.updateProfile.mockRejectedValue(new ApiClientError("Error interno del servidor", 500));
    renderWithProviders(<ProfileSummaryContainer />);
    const name = await screen.findByLabelText("Nombre visible");
    await userEvent.type(name, " R.");
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("No pudimos guardar los cambios. Inténtalo de nuevo.")).toBeInTheDocument();
    expect(screen.queryByText("Error interno del servidor")).not.toBeInTheDocument();
  });

  it("señala en el campo la contraseña actual incorrecta sin cerrar la sesión", async () => {
    mocks.changePassword.mockRejectedValue(new ApiClientError("La contraseña actual es incorrecta.", 400));
    renderWithProviders(<ProfileSummaryContainer />);
    const current = await screen.findByLabelText("Contraseña actual");
    await userEvent.type(current, "Mala123!");
    await userEvent.type(screen.getByLabelText("Nueva contraseña"), "NuevaClave2!");
    await userEvent.type(screen.getByLabelText("Repite la nueva contraseña"), "NuevaClave2!");
    await userEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" }));

    await waitFor(() => expect(current).toHaveAttribute("aria-invalid", "true"));
    expect(current).toHaveAccessibleDescription("La contraseña actual no es correcta.");
    expect(current).toHaveFocus();
    expect(screen.queryByText("La contraseña actual es incorrecta.")).not.toBeInTheDocument();
    expect(mocks.logout).not.toHaveBeenCalled();
  });

  it("señala la contraseña incorrecta al eliminar la cuenta y marca la confirmación pendiente", async () => {
    mocks.deleteAccount.mockRejectedValue(new ApiClientError("Datos incorrectos.", 401));
    renderWithProviders(<ProfileSummaryContainer />);
    await userEvent.click(await screen.findByRole("button", { name: "Eliminar cuenta" }));
    const dialog = screen.getByRole("alertdialog", { name: "¿Eliminar tu cuenta para siempre?" });
    const password = within(dialog).getByLabelText("Contraseña actual");
    const checkbox = within(dialog).getByLabelText("Confirmo que deseo eliminar mi cuenta permanentemente");
    const submit = within(dialog).getByRole("button", { name: "Eliminar cuenta para siempre" });

    await userEvent.type(password, "Mala123!");
    await userEvent.click(submit);
    expect(await within(dialog).findByText(/marca la confirmación/)).toBeInTheDocument();
    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(password).not.toHaveAttribute("aria-invalid");

    await userEvent.click(checkbox);
    await userEvent.click(submit);
    expect(await within(dialog).findByText("La contraseña no es correcta.")).toBeInTheDocument();
    expect(password).toHaveAttribute("aria-invalid", "true");
    expect(password).toHaveFocus();
    expect(mocks.logout).not.toHaveBeenCalled();
  });

  it("lleva el foco al aviso cuando desaparece la sesión cerrada", async () => {
    renderWithProviders(<ProfileSummaryContainer />);
    const list = await screen.findByRole("list", { name: "Sesiones abiertas" });
    mocks.listSessions.mockResolvedValue([sessions[1]]);
    await userEvent.click(within(list).getByRole("button", { name: /Cerrar la sesión iniciada el/ }));
    const dialog = screen.getByRole("alertdialog", { name: "¿Cerrar esta sesión?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Cerrar sesión" }));

    const notice = await screen.findByText("Sesión cerrada.");
    await waitFor(() => expect(mocks.listSessions).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(notice.closest("[tabindex='-1']")).toHaveFocus());
  });

  it("anuncia la carga del perfil", async () => {
    mocks.getProfile.mockReturnValue(new Promise(() => {}));
    renderWithProviders(<ProfileSummaryContainer />);

    expect(await screen.findByRole("status")).toHaveTextContent("Cargando tu perfil…");
  });

  it("ofrece reintentar si el perfil no carga", async () => {
    mocks.getProfile.mockRejectedValueOnce(new Error("caído"));
    renderWithProviders(<ProfileSummaryContainer />);

    expect(await screen.findByText(/No pudimos cargar tu perfil/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("ana@example.com")).toBeInTheDocument();
  });
});
