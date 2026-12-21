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

  const signOut = async () => {
    setPending(true);
    try {
      await logout();
      router.replace(routes.public.login);
    } finally {
      setPending(false);
    }
  };

  return { signOut, pending };
}
