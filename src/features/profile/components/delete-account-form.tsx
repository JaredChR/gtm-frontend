"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { routes } from "@/config/routes";
import { authService } from "@/features/auth/lib/auth-service";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";

export function DeleteAccountForm() {
  const router = useRouter();
  const { logout } = useAuth();
  const { t } = useLanguage();
  const [password, setPassword] = useState("");
  const [confirmado, setConfirmado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!confirmado || !password) {
      setError(t("profileDeleteAccountValidation"));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await authService.deleteAccount(password);
      await logout();
      router.replace(routes.public.home);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("profileDeleteAccountError"));
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-[var(--danger)]">
          {t("profileDeleteAccountTitle")}
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("profileDeleteAccountDescription")}
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1">
            <label
              htmlFor="delete-account-password"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              {t("profileCurrentPassword")}
            </label>
            <Input
              id="delete-account-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={confirmado}
              onChange={(event) => setConfirmado(event.target.checked)}
              className="h-4 w-4"
            />
            {t("profileDeleteAccountConfirm")}
          </label>
          {error ? (
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {error}
            </p>
          ) : null}
          <Button type="submit" variant="outline" className="min-h-11" disabled={loading}>
            {loading ? t("profileDeleteAccountLoading") : t("profileDeleteAccountButton")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
