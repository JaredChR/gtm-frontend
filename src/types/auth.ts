import { UserProfile } from "./user";

/**
 * La sesión web v2 vive en cookies HttpOnly administradas por Spring.
 * El navegador solo conserva el perfil visible, nunca tokens.
 */
export interface AuthSession {
  user: UserProfile | null;
}

export type OAuthProvider = "GOOGLE" | "GITHUB";

export interface SocialLoginRequest {
  provider: OAuthProvider;
  code?: string;
  accessToken?: string;
  redirectUri?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  nombreUsuario: string;
  turnstileToken: string;
}
