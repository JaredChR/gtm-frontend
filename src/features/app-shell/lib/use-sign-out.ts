"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { routes } from "@/config/routes";
import { useAuth } from "@/providers/auth-provider";

/** Cierra la sesión (el proveedor limpia la caché) y vuelve al login. */
export function useSignOut() {
  const { logout } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const signOut = async () => {
    setPending(true);
    setFailed(false);
    try {
      await logout();
      router.replace(routes.public.login);
    } catch {
      // La sesión sigue abierta en el servidor: decirlo permite reintentar.
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return { signOut, pending, failed };
}
