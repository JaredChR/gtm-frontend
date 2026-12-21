import { apiClient } from "@/lib/api-client";
import type { UserProfile, UserRole } from "@/types/user";

export interface RolApiDto {
  id: number;
  nombreRol: string;
}

export interface UsuarioPerfilApiDto {
  id: number;
  email: string;
  nombreUsuario?: string | null;
  zonaHoraria?: string | null;
  activo?: boolean;
  roles?: RolApiDto[] | null;
}

export interface SesionActivaApiDto {
  id: number;
  creadaEn: string;
  expiraEn: string;
  actual: boolean;
}

export interface ActualizarPerfilInput {
  displayName?: string;
  timezone?: string;
}

export function mapPerfil(dto: UsuarioPerfilApiDto): UserProfile {
  const roles = (dto.roles ?? [])
    .map((rol) => rol.nombreRol)
    .filter((rol): rol is UserRole => rol === "USER" || rol === "ADMIN");

  return {
    id: String(dto.id),
    email: dto.email,
    displayName: dto.nombreUsuario?.trim() || dto.email.split("@")[0],
    timezone: dto.zonaHoraria ?? undefined,
    roles: roles.length > 0 ? roles : ["USER"],
  };
}

export const profileService = {
  async getProfile(): Promise<UserProfile> {
    const dto = await apiClient<UsuarioPerfilApiDto>("/usuarios/perfil");
    return mapPerfil(dto);
  },

  async updateProfile(input: ActualizarPerfilInput): Promise<UserProfile> {
    const dto = await apiClient<UsuarioPerfilApiDto>("/usuarios/perfil", {
      method: "PUT",
      body: {
        nombreUsuario: input.displayName,
        zonaHoraria: input.timezone,
      },
    });
    return mapPerfil(dto);
  },

  async changePassword(
    passwordActual: string,
    passwordNueva: string,
  ): Promise<void> {
    await apiClient<void>("/usuarios/cambiar-password", {
      method: "PATCH",
      body: {
        contrasenaActual: passwordActual,
        nuevaContrasena: passwordNueva,
      },
    });
  },

  async listSessions(): Promise<SesionActivaApiDto[]> {
    return apiClient<SesionActivaApiDto[]>("/auth/sesiones");
  },

  async revokeAllSessions(): Promise<void> {
    await apiClient<void>("/auth/sesiones", { method: "DELETE" });
  },

  async revokeSession(sessionId: number): Promise<void> {
    await apiClient<void>(`/auth/sesiones/${sessionId}`, { method: "DELETE" });
  },

  /**
   * Cierra varias sesiones concretas (p. ej. «las demás»). La API solo ofrece
   * revocar una o todas; se envían en serie para no saturarla y se detiene en
   * el primer error para que la lista se vuelva a consultar.
   */
  async revokeSessions(sessionIds: number[]): Promise<void> {
    for (const sessionId of sessionIds) {
      await profileService.revokeSession(sessionId);
    }
  },
};
