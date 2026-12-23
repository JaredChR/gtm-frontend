"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { authService } from "@/features/auth/lib/auth-service";
import { getAppTimeZone, setAppTimeZone } from "@/lib/time-zone";
import type { AuthSession } from "@/types/auth";
import type { UserProfile } from "@/types/user";

interface AuthContextValue {
  session: AuthSession;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionCheck: "valid" | "unauthorized" | "unavailable" | "passwordChanged" | null;
  setSession: (user: UserProfile) => void;
  updateUser: (user: UserProfile) => void;
  logout: (reason?: "passwordChanged") => Promise<void>;
}

const defaultSession: AuthSession = {
  user: null,
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSessionState] = useState<AuthSession>(defaultSession);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionCheck, setSessionCheck] = useState<AuthContextValue["sessionCheck"]>(null);
  // Identificador de la última cuenta cuyos datos pueden estar en caché.
  const cachedUserId = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    authService
      .getSession()
      .then((user) => {
        if (active) {
          setSessionCheck(user ? "valid" : "unauthorized");
          // Antes de pintar la agenda, para que nunca muestre otra zona.
          if (!cachedUserId.current) setAppTimeZone(user?.timezone);
          setSessionState((current) => (current.user ? current : { user }));
        }
      })
      .catch(() => {
        if (active) {
          setSessionCheck("unavailable");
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

  const currentUserId = session.user?.id ?? null;
  useEffect(() => {
    if (currentUserId) cachedUserId.current = currentUserId;
  }, [currentUserId]);

  // Los datos remotos son privados por cuenta: al cambiar de identidad o
  // cerrar sesión se descartan para que otra cuenta del mismo navegador no
  // vea información cacheada de la anterior.
  const setSession = useCallback((user: UserProfile) => {
    if (cachedUserId.current !== user.id) {
      queryClient.clear();
    }
    cachedUserId.current = user.id;
    setAppTimeZone(user.timezone);
    setSessionCheck("valid");
    setSessionState({ user });
  }, [queryClient]);

  const updateUser = useCallback((user: UserProfile) => {
    const previousZone = getAppTimeZone();
    setAppTimeZone(user.timezone);
    // Los rangos por día dependen de la zona: se vuelven a pedir.
    if (getAppTimeZone() !== previousZone) void queryClient.invalidateQueries();
    setSessionState({ user });
  }, [queryClient]);

  const logout = useCallback(async (reason?: "passwordChanged") => {
    try {
      await authService.logout();
    } catch {
      // La sesión local se limpia aunque el servidor no esté disponible.
    } finally {
      queryClient.clear();
      cachedUserId.current = null;
      setAppTimeZone(null);
      setSessionCheck(reason ?? null);
      setSessionState(defaultSession);
    }
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session.user),
      isLoading,
      sessionCheck: session.user ? "valid" : sessionCheck,
      setSession,
      updateUser,
      logout,
    }),
    [session, isLoading, sessionCheck, setSession, updateUser, logout],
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
