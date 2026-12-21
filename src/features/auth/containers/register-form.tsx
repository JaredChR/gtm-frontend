"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useMemo, useState } from "react";
import { Check, Circle, LoaderCircle } from "lucide-react";
import { useForm, useWatch, Controller } from "react-hook-form";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { routes } from "@/config/routes";
import { apiErrorMessage } from "@/lib/translate-api-error";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { useTheme } from "@/providers/theme-provider";
import { Button } from "@/shared/ui/button";
import { Checkbox, Input } from "@/shared/ui/input";
import { PasswordInput } from "@/shared/ui/password-input";
import { RegisterFormValues, createRegisterSchema } from "../lib/validators";
import { AccountEntry } from "../components/account-entry";
import { authService } from "../lib/auth-service";
import { resolvePostLoginRedirect } from "../lib/post-login-redirect";
import { CloudflareTurnstile } from "@/shared/components/cloudflare-turnstile";
import { env } from "@/lib/env";

export function RegisterFormContainer() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { setSession } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [challenge, setChallenge] = useState(0);
  const [verificationFailed, setVerificationFailed] = useState(false);
  const verify = useCallback((token: string) => {
    setTurnstileToken(token);
    setVerificationFailed(false);
  }, []);
  const expire = useCallback(() => setTurnstileToken(null), []);
  const failVerification = useCallback(() => {
    setTurnstileToken(null);
    setVerificationFailed(true);
  }, []);

  const registerSchema = useMemo(
    () =>
      createRegisterSchema({
        emailInvalid: t("authValidationEmailInvalid"),
        passwordMin: t("authValidationPasswordMin"),
        usernameMin: t("authValidationUsernameMin"),
        usernameMax: t("authValidationUsernameMax"),
        passwordsMismatch: t("authValidationPasswordsMismatch"),
        mustAcceptTos: t("authMustAcceptTos"),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTos: false,
    },
  });
  const [password, confirmPassword] = useWatch({ control, name: ["password", "confirmPassword"] });
  const passwordLongEnough = password.length >= 8;
  const passwordsMatch = confirmPassword.length > 0 && confirmPassword === password;

  const onSubmit = async (values: RegisterFormValues) => {
    if (!turnstileToken) {
      setError(t("authVerifyRequired"));
      return;
    }
    setError(null);
    try {
      const user = await authService.register({
        email: values.email,
        password: values.password,
        nombreUsuario: values.displayName,
        turnstileToken,
      });
      setSession(user);
      router.replace(resolvePostLoginRedirect(window.location.search));
    } catch (err) {
      // Un token de Turnstile solo sirve para un envío.
      expire();
      setChallenge((current) => current + 1);
      setError(apiErrorMessage(err, t, "authRegisterError"));
    }
  };

  return (
    <AccountEntry mode="register" error={error} onError={setError}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="block text-sm font-semibold" htmlFor="displayName">
            {t("authUsernameLabel")}
          </label>
          <Input
            id="displayName"
            className="text-base"
            autoComplete="username"
            placeholder={t("authUsernamePlaceholder")}
            aria-invalid={errors.displayName ? true : undefined}
            aria-describedby={errors.displayName ? "register-display-name-error" : undefined}
            {...register("displayName")}
          />
          {errors.displayName ? (
            <p
              id="register-display-name-error"
              role="alert"
              className="text-sm font-medium text-danger"
            >
              {errors.displayName.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-semibold" htmlFor="email">
            {t("authEmailLabel")}
          </label>
          <Input
            id="email"
            className="text-base"
            type="email"
            autoComplete="email"
            placeholder={t("authEmailPlaceholder")}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            {...register("email")}
          />
          {errors.email ? (
            <p id="register-email-error" role="alert" className="text-sm font-medium text-danger">
              {errors.email.message}
            </p>
          ) : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-sm font-semibold" htmlFor="password">
              {t("authPasswordLabel")}
            </label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              className="text-base"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={
                errors.password ? "register-password-error" : "register-password-hint"
              }
              {...register("password")}
            />
            {errors.password ? (
              <p
                id="register-password-error"
                role="alert"
                className="text-sm font-medium text-danger"
              >
                {errors.password.message}
              </p>
            ) : (
              <p
                id="register-password-hint"
                data-met={passwordLongEnough}
                className={cn(
                  "flex items-center gap-1.5 text-sm transition-colors",
                  passwordLongEnough ? "text-success" : "text-muted",
                )}
              >
                {passwordLongEnough ? (
                  <Check aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
                ) : (
                  <Circle aria-hidden className="size-3.5 shrink-0" />
                )}
                {t("authPasswordHint")}
                {passwordLongEnough ? (
                  <span className="sr-only">{t("authRequirementMet")}</span>
                ) : null}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-semibold" htmlFor="confirmPassword">
              {t("authConfirmPasswordLabel")}
            </label>
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              className="text-base"
              aria-invalid={errors.confirmPassword ? true : undefined}
              aria-describedby={
                errors.confirmPassword
                  ? "register-confirm-password-error"
                  : confirmPassword
                    ? "register-confirm-password-hint"
                    : undefined
              }
              {...register("confirmPassword")}
            />
            {errors.confirmPassword ? (
              <p
                id="register-confirm-password-error"
                role="alert"
                className="text-sm font-medium text-danger"
              >
                {errors.confirmPassword.message}
              </p>
            ) : confirmPassword ? (
              <p
                id="register-confirm-password-hint"
                className={cn(
                  "flex items-center gap-1.5 text-sm",
                  passwordsMatch ? "text-success" : "text-muted",
                )}
              >
                {passwordsMatch ? (
                  <Check aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
                ) : (
                  <Circle aria-hidden className="size-3.5 shrink-0" />
                )}
                {t(passwordsMatch ? "authPasswordsMatch" : "authPasswordsNoMatch")}
              </p>
            ) : null}
          </div>
        </div>

        {/* TOS Checkbox */}
        <div className="space-y-1">
          <Controller
            name="acceptTos"
            control={control}
            render={({ field }) => (
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <Checkbox
                  ref={field.ref}
                  checked={field.value}
                  onChange={field.onChange}
                  aria-invalid={errors.acceptTos ? true : undefined}
                  aria-describedby={errors.acceptTos ? "register-tos-error" : undefined}
                />
                <span className="text-sm text-muted">
                  {t("authAcceptTos")}{" "}
                  <Link
                    href={routes.public.terms}
                    target="_blank"
                    className="font-medium text-accent underline underline-offset-4"
                  >
                    {t("authTermsOfService")}
                  </Link>
                </span>
              </label>
            )}
          />
          {errors.acceptTos ? (
            <p id="register-tos-error" role="alert" className="text-sm font-medium text-danger">
              {errors.acceptTos.message}
            </p>
          ) : null}
        </div>

        <div className="relative min-h-[65px] max-[340px]:-mx-3">
          <CloudflareTurnstile
            key={challenge}
            siteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
            theme={theme}
            onVerify={verify}
            onExpire={expire}
            onError={failVerification}
          />
          {!turnstileToken && (
            <p role="status" className="text-sm text-muted">
              {t(verificationFailed ? "authVerifyError" : "authVerifyRequired")}
            </p>
          )}
        </div>
        <Button
          type="submit"
          size="lg"
          className="w-full font-semibold"
          disabled={isSubmitting || !turnstileToken}
          aria-busy={isSubmitting || undefined}
        >
          {isSubmitting ? (
            <LoaderCircle aria-hidden className="size-[18px] motion-safe:animate-spin" />
          ) : null}
          {isSubmitting ? t("authRegisterLoading") : t("authRegisterButton")}
        </Button>
      </form>
    </AccountEntry>
  );
}
