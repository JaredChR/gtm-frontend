"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, LoaderCircle, MailCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { routes } from "@/config/routes";
import { ApiClientError } from "@/lib/api-client";
import { useLanguage } from "@/providers/language-provider";
import { RecoveryLetter } from "@/shared/brand/sketches";
import { Button, buttonClasses } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { AccountLayout } from "../components/account-layout";
import { authService } from "../lib/auth-service";

const schema = z.object({ email: z.email() });
type ForgotPasswordFormValues = z.infer<typeof schema>;

export function ForgotPasswordFormContainer() {
  const { t } = useLanguage();
  const [step, setStep] = useState<"request" | "sent" | "edit">("request");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const sent = step === "sent";

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    if (step === "sent") titleRef.current?.focus();
    if (step === "edit") setFocus("email", { shouldSelect: true });
  }, [step, setFocus]);

  const onSubmit = async ({ email }: ForgotPasswordFormValues) => {
    try {
      await authService.requestPasswordReset(email);
      setStep("sent");
    } catch (err) {
      setError("root", {
        type: err instanceof ApiClientError && err.status === 429 ? "rateLimit" : "request",
      });
    }
  };

  return (
    <AccountLayout
      sketch={RecoveryLetter}
      titleRef={titleRef}
      title={t(sent ? "authForgotPasswordSentTitle" : "authForgotPasswordTitle")}
      description={t(sent ? "authForgotPasswordSuccess" : "authForgotPasswordDescription")}
    >
      {sent ? (
        <>
          <p className="mb-6 flex items-center gap-3 text-sm text-muted">
            <MailCheck aria-hidden className="shrink-0 text-success" />
            {t("authForgotPasswordHint")}
          </p>
          <Link href={routes.public.login} className={buttonClasses("primary", "lg", "w-full")}>
            {t("authBackToLogin")}
          </Link>
          <Button
            variant="ghost"
            className="mt-3 w-full text-accent"
            onClick={() => setStep("edit")}
          >
            {t("authForgotPasswordEdit")}
          </Button>
        </>
      ) : (
        <>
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
                readOnly={isSubmitting}
                required
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "recovery-email-error" : undefined}
                {...register("email")}
              />
              {errors.email && (
                <p
                  id="recovery-email-error"
                  role="alert"
                  className="text-sm font-medium text-danger"
                >
                  {t("authValidationEmailInvalid")}
                </p>
              )}
            </div>
            <Button type="submit" size="lg" className="w-full font-semibold" disabled={isSubmitting}>
              {isSubmitting && (
                <LoaderCircle aria-hidden size={18} className="motion-safe:animate-spin" />
              )}
              {t(isSubmitting ? "authForgotPasswordLoading" : "authForgotPasswordButton")}
            </Button>
            {errors.root && (
              <p
                role="alert"
                className="rounded-lg bg-danger-soft p-3 text-sm font-medium text-danger"
              >
                {t(
                  errors.root.type === "rateLimit"
                    ? "authForgotPasswordLimit"
                    : "authForgotPasswordError",
                )}
              </p>
            )}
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
