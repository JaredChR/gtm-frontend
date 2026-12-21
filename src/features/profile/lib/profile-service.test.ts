import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import { mapPerfil, profileService } from "./profile-service";

vi.mock("@/lib/api-client", () => ({
  apiClient: vi.fn(),
}));

const apiClientMock = vi.mocked(apiClient);

describe("profileService", () => {
  beforeEach(() => {
    apiClientMock.mockReset();
  });

  it("mapea el perfil real de la API v2", () => {
    const profile = mapPerfil({
      id: 9,
      email: "estudiante@example.com",
      nombreUsuario: "Ana",
      zonaHoraria: "America/Costa_Rica",
      activo: true,
      roles: [{ id: 1, nombreRol: "USER" }],
    });

    expect(profile).toEqual({
      id: "9",
      email: "estudiante@example.com",
      displayName: "Ana",
      timezone: "America/Costa_Rica",
      roles: ["USER"],
    });
  });

  it("actualiza el perfil con los nombres del contrato v2", async () => {
    apiClientMock.mockResolvedValue({
      id: 1,
      email: "user@example.com",
      nombreUsuario: "Nuevo",
      zonaHoraria: "Europe/Madrid",
    });

    const updated = await profileService.updateProfile({
      displayName: "Nuevo",
      timezone: "Europe/Madrid",
    });

    expect(apiClientMock).toHaveBeenCalledWith("/usuarios/perfil", {
      method: "PUT",
      body: { nombreUsuario: "Nuevo", zonaHoraria: "Europe/Madrid" },
    });
    expect(updated.displayName).toBe("Nuevo");
    expect(updated.timezone).toBe("Europe/Madrid");
  });

  it("cambia la contraseña mediante PATCH", async () => {
    apiClientMock.mockResolvedValue(undefined);

    await profileService.changePassword("Actual1!", "Nueva2!");

    expect(apiClientMock).toHaveBeenCalledWith("/usuarios/cambiar-password", {
      method: "PATCH",
      body: {
        contrasenaActual: "Actual1!",
        nuevaContrasena: "Nueva2!",
      },
    });
  });

  it("lista y revoca sesiones en /auth/sesiones", async () => {
    apiClientMock.mockResolvedValue([
      { id: 3, creadaEn: "2026-12-14T15:00:00", expiraEn: "2027-01-13T15:00:00", actual: true },
    ]);

    const sessions = await profileService.listSessions();
    expect(apiClientMock).toHaveBeenCalledWith("/auth/sesiones");
    expect(sessions[0].actual).toBe(true);

    apiClientMock.mockResolvedValue(undefined);
    await profileService.revokeSession(3);
    expect(apiClientMock).toHaveBeenCalledWith("/auth/sesiones/3", { method: "DELETE" });

    await profileService.revokeAllSessions();
    expect(apiClientMock).toHaveBeenCalledWith("/auth/sesiones", { method: "DELETE" });
  });

  it("cierra varias sesiones una a una y se detiene en el primer error", async () => {
    apiClientMock.mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("Fallo"));

    await expect(profileService.revokeSessions([4, 5, 6])).rejects.toThrow("Fallo");

    expect(apiClientMock).toHaveBeenCalledTimes(2);
    expect(apiClientMock).toHaveBeenNthCalledWith(1, "/auth/sesiones/4", { method: "DELETE" });
    expect(apiClientMock).toHaveBeenNthCalledWith(2, "/auth/sesiones/5", { method: "DELETE" });
  });
});
