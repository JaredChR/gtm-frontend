"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { routes } from "@/config/routes";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { RecoveryLetter } from "@/shared/brand/sketches";
import { InlineAlert } from "@/shared/ui/alert";
import { Button, buttonClasses } from "@/shared/ui/button";
import { PasswordInput } from "@/shared/ui/password-input";
import { AccountLayout } from "../components/account-layout";
import { authService } from "../lib/auth-service";
import { passwordFits } from "../lib/validators";

export function ResetPasswordForm({ token }: { token: string }) {
  const { t } = useLanguage();
  const { logout, isAuthenticated } = useAuth();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z
        .object({
          password: z.string().min(8, t("authValidationPasswordMin")).refine(passwordFits, t("authValidationPasswordMax")),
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
      if (isAuthenticated) await logout("passwordChanged");
      setSuccess(true);
    } catch (err) {
      setError(apiErrorMessage(err, t, "authResetError"));
    }
  };

  return (
    <AccountLayout
      sketch={RecoveryLetter}
      title={t("authResetTitle")}
      description={t("authResetDescription")}
    >
      {success ? (
        <div className="space-y-5">
          <InlineAlert tone="success">{t("authResetSuccess")}</InlineAlert>
          <Link href={routes.public.login} className={buttonClasses("primary", "lg", "w-full")}>
            {t("authBackToLogin")}
          </Link>
        </div>
      ) : (
        <>
          {!token ? (
            <InlineAlert tone="danger" className="mb-5">
              {t("authResetInvalidToken")}
            </InlineAlert>
          ) : null}
          <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-sm font-semibold" htmlFor="reset-password">
                {t("authResetNewPassword")}
              </label>
              <PasswordInput
                id="reset-password"
                autoComplete="new-password"
                className="min-h-12 text-base"
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={errors.password ? "reset-password-error" : undefined}
                {...register("password")}
              />
              {errors.password ? (
                <p id="reset-password-error" role="alert" className="text-sm font-medium text-danger">
                  {errors.password.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-semibold" htmlFor="reset-confirm">
                {t("authConfirmPasswordLabel")}
              </label>
              <PasswordInput
                id="reset-confirm"
                autoComplete="new-password"
                className="min-h-12 text-base"
                aria-invalid={errors.confirmPassword ? true : undefined}
                aria-describedby={errors.confirmPassword ? "reset-confirm-error" : undefined}
                {...register("confirmPassword")}
              />
              {errors.confirmPassword ? (
                <p id="reset-confirm-error" role="alert" className="text-sm font-medium text-danger">
                  {errors.confirmPassword.message}
                </p>
              ) : null}
            </div>
            {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
            <Button
              type="submit"
              size="lg"
              className="w-full font-semibold"
              disabled={isSubmitting || !token}
              aria-busy={isSubmitting || undefined}
            >
              {isSubmitting ? (
                <LoaderCircle aria-hidden className="size-[18px] motion-safe:animate-spin" />
              ) : null}
              {isSubmitting ? t("authResetLoading") : t("authResetButton")}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <Link
              href={routes.public.login}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent underline-offset-4 hover:underline"
            >
              <ArrowLeft aria-hidden size={16} />
              {t("authBackToLogin")}
            </Link>
          </div>
        </>
      )}
    </AccountLayout>
  );
}
