import { env } from "@/lib/env";
import { authService } from "./auth-service";
import type { OAuthProvider } from "@/types/auth";

export type OAuthProviderKey = "google" | "github";

interface OAuthProviderConfig {
  label: string;
  clientId: string;
}

const oauthProviders: Record<OAuthProviderKey, OAuthProviderConfig> = {
  google: {
    label: "Google",
    clientId: env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  },
  github: {
    label: "GitHub",
    clientId: env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
  },
};

export function isOAuthProvider(value: string | undefined | null): value is OAuthProviderKey {
  return value === "google" || value === "github";
}

export function getProviderLabel(provider: OAuthProviderKey): string {
  return oauthProviders[provider].label;
}

export function isOAuthConfigured(provider: OAuthProviderKey): boolean {
  return Boolean(oauthProviders[provider].clientId);
}

export function getConfiguredOAuthProviders(): OAuthProviderKey[] {
  return (["google", "github"] as const).filter(isOAuthConfigured);
}

export function hasConfiguredOAuthProviders(): boolean {
  return getConfiguredOAuthProviders().length > 0;
}

export function mapToApiProvider(provider: OAuthProviderKey): OAuthProvider {
  return provider === "google" ? "GOOGLE" : "GITHUB";
}

/**
 * Solicita al backend la URL de autorización con state y PKCE S256.
 * El navegador no genera ni almacena el state: lo gestiona el servidor y lo
 * vincula con una cookie HttpOnly.
 */
export async function startOAuthFlow(provider: OAuthProviderKey): Promise<void> {
  if (typeof window === "undefined") return;
  const response = await authService.startOAuth(mapToApiProvider(provider));
  if (!response.authorizationUrl) {
    throw new Error(`No se pudo iniciar el flujo OAuth de ${getProviderLabel(provider)}.`);
  }
  window.location.assign(response.authorizationUrl);
}

/** Igual que el acceso, pero conecta el proveedor a la cuenta ya autenticada. */
export async function startOAuthLink(provider: OAuthProviderKey): Promise<void> {
  if (typeof window === "undefined") return;
  const response = await authService.startOAuthLink(mapToApiProvider(provider));
  if (!response.authorizationUrl) {
    throw new Error(`No se pudo iniciar el flujo OAuth de ${getProviderLabel(provider)}.`);
  }
  window.location.assign(response.authorizationUrl);
}
