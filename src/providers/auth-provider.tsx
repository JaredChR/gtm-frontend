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
import { onSessionRejected } from "@/lib/api-client";
import { getAppTimeZone, setAppTimeZone } from "@/lib/time-zone";
import type { AuthSession } from "@/types/auth";
import type { UserProfile } from "@/types/user";

interface AuthContextValue {
  session: AuthSession;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionCheck: "valid" | "unauthorized" | "unavailable" | "passwordChanged" | null;
  setSession: (user: UserProfile) => void;
  updateUser: (user: UserProfile) => boolean;
  /**
   * Sin motivo, un fallo de la API se propaga y la sesión sigue abierta. Con
   * motivo, el servidor ya la revocó y los datos locales se limpian siempre.
   */
  logout: (reason?: "passwordChanged" | "closed") => Promise<void>;
}

const SESSION_CHANNEL = "gtm-session";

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
  const initialCheckPending = useRef(true);
  const channel = useRef<BroadcastChannel | null>(null);
  // Durante la comprobación inicial o un cierre, un rechazo no es una sorpresa.
  const expectRejection = useRef(true);

  const endSession = useCallback((check: AuthContextValue["sessionCheck"]) => {
    initialCheckPending.current = false;
    setIsLoading(false);
    queryClient.clear();
    cachedUserId.current = null;
    setAppTimeZone(null);
    setSessionCheck(check);
    setSessionState(defaultSession);
  }, [queryClient]);

  useEffect(
    () =>
      onSessionRejected(() => {
        if (cachedUserId.current && !expectRejection.current) endSession("unauthorized");
      }),
    [endSession],
  );

  // Las pestañas comparten cookies: si otra cierra la sesión o entra con otra
  // cuenta, esta no puede seguir mostrando ni enviando datos de la anterior.
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const current = new BroadcastChannel(SESSION_CHANNEL);
    channel.current = current;
    current.onmessage = ({ data }: MessageEvent<string | null>) => {
      if (!initialCheckPending.current && (!cachedUserId.current || data === cachedUserId.current)) return;
      endSession(data ? null : "unauthorized");
      if (data) window.location.reload();
    };
    return () => {
      channel.current = null;
      current.close();
    };
  }, [endSession]);

  useEffect(() => {
    let active = true;
    authService
      .getSession()
      .then((user) => {
        if (active && initialCheckPending.current) {
          cachedUserId.current = user?.id ?? null;
          setSessionCheck(user ? "valid" : "unauthorized");
          // Antes de pintar la agenda, para que nunca muestre otra zona.
          setAppTimeZone(user?.timezone);
          setSessionState({ user });
        }
      })
      .catch(() => {
        if (active && initialCheckPending.current) {
          setSessionCheck("unavailable");
          setSessionState(defaultSession);
        }
      })
      .finally(() => {
        if (!active) return;
        initialCheckPending.current = false;
        expectRejection.current = false;
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Los datos remotos son privados por cuenta: al cambiar de identidad o
  // cerrar sesión se descartan para que otra cuenta del mismo navegador no
  // vea información cacheada de la anterior.
  const setSession = useCallback((user: UserProfile) => {
    initialCheckPending.current = false;
    expectRejection.current = false;
    setIsLoading(false);
    if (cachedUserId.current !== user.id) {
      queryClient.clear();
    }
    cachedUserId.current = user.id;
    setAppTimeZone(user.timezone);
    setSessionCheck("valid");
    setSessionState({ user });
    channel.current?.postMessage(user.id);
  }, [queryClient]);

  const updateUser = useCallback((user: UserProfile) => {
    if (user.id !== cachedUserId.current) return false;
    const previousZone = getAppTimeZone();
    setAppTimeZone(user.timezone);
    // Los rangos por día dependen de la zona: se vuelven a pedir.
    if (getAppTimeZone() !== previousZone) void queryClient.invalidateQueries();
    setSessionState({ user });
    return true;
  }, [queryClient]);

  const logout = useCallback(async (reason?: "passwordChanged" | "closed") => {
    expectRejection.current = true;
    try {
      await authService.logout();
    } catch (error) {
      if (!reason) throw error;
    } finally {
      expectRejection.current = false;
    }
    endSession(reason === "passwordChanged" ? reason : null);
    channel.current?.postMessage(null);
  }, [endSession]);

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
