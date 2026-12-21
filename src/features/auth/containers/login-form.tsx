"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { routes } from "@/config/routes";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { PasswordInput } from "@/shared/ui/password-input";
import { LoginFormValues, createLoginSchema } from "../lib/validators";
import { AccountEntry } from "../components/account-entry";
import { authService } from "../lib/auth-service";
import { resolvePostLoginRedirect } from "../lib/post-login-redirect";

export function LoginFormContainer() {
  const { t } = useLanguage();
  const { setSession } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const loginSchema = useMemo(
    () =>
      createLoginSchema({
        emailInvalid: t("authValidationEmailInvalid"),
        passwordMin: t("authValidationPasswordMin"),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setError(null);
    try {
      const user = await authService.login(values);
      setSession(user);
      router.replace(resolvePostLoginRedirect(window.location.search));
    } catch (err) {
      setError(apiErrorMessage(err, t, "authLoginError"));
    }
  };

  return (
    <AccountEntry mode="login" error={error} onError={setError}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <label className="block text-sm font-semibold" htmlFor="email">
            {t("authEmailLabel")}
          </label>
          <Input
            id="email"
            type="email"
            className="min-h-12 text-base"
            autoComplete="email"
            placeholder={t("authEmailPlaceholder")}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
          />
          {errors.email ? (
            <p id="login-email-error" role="alert" className="text-sm font-medium text-danger">
              {errors.email.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-semibold" htmlFor="password">
            {t("authPasswordLabel")}
          </label>
          <PasswordInput
            id="password"
            className="min-h-12 text-base"
            autoComplete="current-password"
            placeholder={t("authPasswordPlaceholder")}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            {...register("password")}
          />
          {errors.password ? (
            <p id="login-password-error" role="alert" className="text-sm font-medium text-danger">
              {errors.password.message}
            </p>
          ) : null}
          <div className="flex justify-end">
            <Link
              href={routes.public.forgotPassword}
              className="inline-flex min-h-9 items-center text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              {t("authForgotPassword")}
            </Link>
          </div>
        </div>
        <Button
          type="submit"
          size="lg"
          className="w-full font-semibold"
          disabled={isSubmitting}
          aria-busy={isSubmitting || undefined}
        >
          {isSubmitting ? (
            <LoaderCircle aria-hidden className="size-[18px] motion-safe:animate-spin" />
          ) : null}
          {isSubmitting ? t("authLoginLoading") : t("authLoginButton")}
        </Button>
      </form>
    </AccountEntry>
  );
}
