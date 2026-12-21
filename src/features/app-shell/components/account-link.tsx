"use client";

import Link from "next/link";
import { routes } from "@/config/routes";
import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { Monogram } from "@/shared/ui/monogram";

interface AccountLinkProps {
  active: boolean;
  onNavigate?: () => void;
  className?: string;
}

/**
 * Ficha de la cuenta: monograma, nombre y correo. Es el acceso a «Perfil y
 * seguridad»; ese nombre se anuncia antes que los datos de la persona.
 */
export function AccountLink({ active, onNavigate, className }: AccountLinkProps) {
  const { t } = useLanguage();
  const { session } = useAuth();
  const user = session.user;

  return (
    <Link
      href={routes.protected.profile}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={cn(
        "flex min-h-13 min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-1.5 transition-colors",
        active ? "bg-accent-soft" : "hover:bg-muted-soft",
        className,
      )}
    >
      <Monogram name={user?.displayName} email={user?.email} />
      <span className="min-w-0 flex-1">
        <span className="sr-only">{t("shellNavProfile")}: </span>
        <span
          className={cn(
            "block truncate text-sm",
            active ? "font-semibold text-accent-strong" : "font-medium",
          )}
        >
          {user?.displayName ?? "\u00a0"}
        </span>
        <span className="block truncate text-xs text-muted">{user?.email ?? "\u00a0"}</span>
      </span>
    </Link>
  );
}
