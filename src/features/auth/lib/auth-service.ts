import { ApiClientError, apiClient, clearCsrfToken } from "@/lib/api-client";
import { deviceTimeZone } from "@/features/profile/lib/timezones";
import type {
  LoginRequest,
  OAuthProvider,
  RegisterRequest,
} from "@/types/auth";
import type { UserProfile, UserRole } from "@/types/user";
import type { ApiSchema } from "@/types/api-schemas";

type UsuarioDto = ApiSchema<"UsuarioDto">;

function mapUsuario(dto: UsuarioDto): UserProfile {
  const roles: UserRole[] = (dto.roles ?? [])
    .map((rol) => (typeof rol === "string" ? rol : rol.nombreRol))
    .filter((rol): rol is string => typeof rol === "string")
    .map((rol) => rol.replace(/^ROLE_/, ""))
    .filter((rol): rol is UserRole => rol === "USER" || rol === "ADMIN");

  return {
    id: String(dto.id),
    email: dto.email,
    displayName: dto.nombreUsuario || dto.email.split("@")[0],
    timezone: dto.zonaHoraria ?? undefined,
    roles: roles.length > 0 ? roles : ["USER"],
  };
}

export const authService = {
  async login(payload: LoginRequest): Promise<UserProfile> {
    const dto = await apiClient<UsuarioDto>("/auth/login", {
      method: "POST",
      body: payload,
    });
    return mapUsuario(dto);
  },

  async register(payload: RegisterRequest): Promise<UserProfile> {
    await apiClient<UsuarioDto>("/auth/registro", {
      method: "POST",
      // La cuenta nace con la zona del dispositivo; se cambia en el perfil.
      body: { ...payload, zonaHoraria: deviceTimeZone() },
    });
    return authService.login({ email: payload.email, password: payload.password });
  },

  async startOAuth(provider: OAuthProvider): Promise<{ authorizationUrl: string }> {
    return apiClient<{ provider: string; authorizationUrl: string }>(
      `/auth/oauth/${provider.toLowerCase()}/start`,
      { method: "GET" },
    );
  },

  /** Inicia la conexión del proveedor con la cuenta de la sesión actual. */
  async startOAuthLink(provider: OAuthProvider): Promise<{ authorizationUrl: string }> {
    return apiClient<{ provider: string; authorizationUrl: string }>(
      `/auth/oauth/${provider.toLowerCase()}/link/start`,
      { method: "POST" },
    );
  },

  async listLinkedProviders(): Promise<OAuthProvider[]> {
    return apiClient<OAuthProvider[]>("/auth/identidades", { method: "GET" });
  },

  async unlinkProvider(provider: OAuthProvider): Promise<void> {
    await apiClient(`/auth/identidades/${provider.toLowerCase()}`, { method: "DELETE" });
  },

  async completeOAuth(
    provider: OAuthProvider,
    code: string,
    state: string,
  ): Promise<UserProfile> {
    const dto = await apiClient<UsuarioDto>(
      `/auth/oauth/${provider.toLowerCase()}/callback`,
      {
        method: "POST",
        body: { code, state },
      },
    );
    return mapUsuario(dto);
  },

  async getSession(): Promise<UserProfile | null> {
    try {
      const dto = await apiClient<UsuarioDto>("/auth/sesion", { method: "GET" });
      return mapUsuario(dto);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        return null;
      }
      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiClient<void>("/auth/logout", { method: "POST" });
    } finally {
      clearCsrfToken();
    }
  },

  async requestPasswordReset(email: string): Promise<void> {
    await apiClient<void>("/auth/recuperacion", {
      method: "POST",
      body: { email },
    });
  },

  async resetPassword(token: string, nuevaPassword: string): Promise<void> {
    await apiClient<void>("/auth/restablecer", {
      method: "POST",
      body: { token, nuevaPassword },
    });
  },

  async deleteAccount(passwordActual: string): Promise<void> {
    try {
      await apiClient<void>("/auth/cuenta/eliminar", {
        method: "POST",
        body: { passwordActual },
      });
    } finally {
      clearCsrfToken();
    }
  },
};
