"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { routes } from "@/config/routes";
import { AuthCard } from "@/features/auth/components/auth-card";
import { authService } from "@/features/auth/lib/auth-service";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

export function ResetPasswordForm({ token }: { token: string }) {
  const { t } = useLanguage();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(token ? null : t("authResetInvalidToken"));

  const schema = useMemo(
    () =>
      z
        .object({
          password: z.string().min(8, t("authValidationPasswordMin")).max(72),
          confirmPassword: z.string(),
        })
        .refine((values) => values.password === values.confirmPassword, {
          path: ["confirmPassword"],
          message: t("authValidationPasswordsMismatch"),
        }),
    [t],
  );

  type ResetValues = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ResetValues) => {
    setError(null);
    try {
      await authService.resetPassword(token, values.password);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("authResetError"));
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <AuthCard
        title={t("authResetTitle")}
        description={t("authResetDescription")}
        alternateCta={{ label: t("authBackToLogin"), href: routes.public.login }}
        appName={t("authAppName")}
        securityNote={t("authSecurityNote")}
        homeLabel={t("home")}
      >
        {success ? (
          <div className="space-y-4">
            <p role="status" className="text-sm font-medium text-[var(--success)]">
              {t("authResetSuccess")}
            </p>
            <Link href={routes.public.login} className="text-sm font-medium text-[var(--accent)] underline">
              {t("authBackToLogin")}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="space-y-1">
              <label htmlFor="reset-password" className="block text-sm font-medium text-[var(--text-primary)]">
                {t("authResetNewPassword")}
              </label>
              <Input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                {...register("password")}
              />
              {errors.password ? (
                <p role="alert" className="text-sm font-medium text-[var(--danger)]">
                  {errors.password.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1">
              <label htmlFor="reset-confirm" className="block text-sm font-medium text-[var(--text-primary)]">
                {t("authConfirmPasswordLabel")}
              </label>
              <Input
                id="reset-confirm"
                type="password"
                autoComplete="new-password"
                {...register("confirmPassword")}
              />
              {errors.confirmPassword ? (
                <p role="alert" className="text-sm font-medium text-[var(--danger)]">
                  {errors.confirmPassword.message}
                </p>
              ) : null}
            </div>
            {error ? (
              <p role="alert" className="text-sm font-medium text-[var(--danger)]">{error}</p>
            ) : null}
            <Button type="submit" className="min-h-11 w-full" disabled={isSubmitting || !token}>
              {isSubmitting ? t("authResetLoading") : t("authResetButton")}
            </Button>
          </form>
        )}
      </AuthCard>
    </div>
  );
}
