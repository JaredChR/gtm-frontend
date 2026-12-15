"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authService } from "@/features/auth/lib/auth-service";
import type { AuthSession } from "@/types/auth";
import type { UserProfile } from "@/types/user";

interface AuthContextValue {
  session: AuthSession;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (user: UserProfile) => void;
  updateUser: (user: UserProfile) => void;
  logout: () => Promise<void>;
}

const defaultSession: AuthSession = {
  user: null,
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession>(defaultSession);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authService
      .getSession()
      .then((user) => {
        if (active) {
          setSessionState((current) => (current.user ? current : { user }));
        }
      })
      .catch(() => {
        if (active) {
          setSessionState((current) => (current.user ? current : defaultSession));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const setSession = (user: UserProfile) => {
    setSessionState({ user });
  };

  const updateUser = (user: UserProfile) => {
    setSessionState({ user });
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // La sesión local se limpia aunque el servidor no esté disponible.
    } finally {
      setSessionState(defaultSession);
    }
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session.user),
      isLoading,
      setSession,
      updateUser,
      logout,
    }),
    [session, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
}
