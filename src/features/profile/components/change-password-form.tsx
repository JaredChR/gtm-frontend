"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { routes } from "@/config/routes";
import { translateApiError } from "@/lib/translate-api-error";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { profileService } from "../lib/profile-service";

export function ChangePasswordForm() {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, t("authValidationPasswordMin")),
          newPassword: z.string().min(8, t("profilePasswordMin")).max(72),
          confirmPassword: z.string(),
        })
        .refine((values) => values.newPassword === values.confirmPassword, {
          path: ["confirmPassword"],
          message: t("profilePasswordMismatch"),
        })
        .refine((values) => values.newPassword !== values.currentPassword, {
          path: ["newPassword"],
          message: t("profilePasswordSame"),
        }),
    [t],
  );

  type PasswordValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: PasswordValues) =>
      profileService.changePassword(values.currentPassword, values.newPassword),
    onSuccess: async () => {
      setError(null);
      setSuccess(true);
      reset();
      await logout();
    },
    onError: (err) => {
      setSuccess(false);
      setError(
        err instanceof Error
          ? translateApiError(err.message, t)
          : t("profilePasswordError"),
      );
    },
  });

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
          {t("profilePasswordTitle")}
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("profilePasswordDescription")}
        </p>
      </CardHeader>
      <CardContent>
        {success ? (
          <div className="space-y-3">
            <p role="status" className="text-sm font-medium text-[var(--success)]">
              {t("profilePasswordSuccess")}
            </p>
            <Link
              href={routes.public.login}
              className="inline-flex min-h-10 items-center text-sm font-medium text-[var(--accent)] underline"
            >
              {t("authBackToLogin")}
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit((values) => {
              setError(null);
              mutation.mutate(values);
            })}
            className="space-y-3"
            noValidate
          >
            <div className="space-y-1">
              <label
                htmlFor="profile-current-password"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                {t("profileCurrentPassword")}
              </label>
              <Input
                id="profile-current-password"
                type="password"
                autoComplete="current-password"
                {...register("currentPassword")}
              />
              {errors.currentPassword ? (
                <p role="alert" className="text-sm font-medium text-[var(--danger)]">
                  {errors.currentPassword.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1">
              <label
                htmlFor="profile-new-password"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                {t("profileNewPassword")}
              </label>
              <Input
                id="profile-new-password"
                type="password"
                autoComplete="new-password"
                {...register("newPassword")}
              />
              {errors.newPassword ? (
                <p role="alert" className="text-sm font-medium text-[var(--danger)]">
                  {errors.newPassword.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1">
              <label
                htmlFor="profile-confirm-password"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                {t("profileConfirmPassword")}
              </label>
              <Input
                id="profile-confirm-password"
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
              <p role="alert" className="text-sm font-medium text-[var(--danger)]">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="min-h-11" disabled={mutation.isPending}>
              {mutation.isPending
                ? t("profilePasswordSaving")
                : t("profilePasswordButton")}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
