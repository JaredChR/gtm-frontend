"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Check, Circle } from "lucide-react";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { passwordFits } from "@/features/auth/lib/validators";
import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { PasswordInput } from "@/shared/ui/password-input";
import { passwordFieldError, profileErrorText } from "../lib/profile-errors";
import { profileService } from "../lib/profile-service";

const MIN_LENGTH = 8;
const REQUIREMENTS_ID = "profile-password-requirements";

interface ChangePasswordFormProps {
  /** Se invoca tras cambiarla: la API revoca todas las sesiones. */
  onChanged: () => void;
}

export function ChangePasswordForm({ onChanged }: ChangePasswordFormProps) {
  const { t } = useLanguage();
  const { logout } = useAuth();

  const schema = useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, t("profileViewCurrentPasswordRequired")),
          newPassword: z
            .string()
            .min(MIN_LENGTH, t("profileViewPasswordLengthError"))
            .refine(passwordFits, t("authValidationPasswordMax")),
          confirmPassword: z.string(),
        })
        .refine((values) => values.newPassword !== values.currentPassword, {
          path: ["newPassword"],
          message: t("profileViewPasswordSameError"),
        })
        .refine((values) => values.newPassword === values.confirmPassword, {
          path: ["confirmPassword"],
          message: t("profileViewPasswordMismatchError"),
        }),
    [t],
  );
  type PasswordValues = z.infer<typeof schema>;

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const [currentPassword, newPassword, confirmPassword] = useWatch({
    control,
    name: ["currentPassword", "newPassword", "confirmPassword"],
  });

  const requirements = [
    {
      key: "length",
      label: t("profileViewRequirementLength"),
      met: newPassword.length >= MIN_LENGTH && passwordFits(newPassword),
    },
    {
      key: "different",
      label: t("profileViewRequirementDifferent"),
      met: newPassword.length > 0 && newPassword !== currentPassword,
    },
    {
      key: "match",
      label: t("profileViewRequirementMatch"),
      met: confirmPassword.length > 0 && confirmPassword === newPassword,
    },
  ];

  const mutation = useMutation({
    mutationFn: (values: PasswordValues) =>
      profileService.changePassword(values.currentPassword, values.newPassword),
    onSuccess: async () => {
      // Primero se muestra la confirmación; después se limpia la sesión local.
      onChanged();
      await logout("passwordChanged");
    },
    onError: (error) => {
      // Los errores propios de un campo se muestran junto a él y lo enfocan.
      const fieldError = passwordFieldError(error);
      if (fieldError) setError(fieldError.field, { message: t(fieldError.key) }, { shouldFocus: true });
    },
  });
  const formError = mutation.isError && !passwordFieldError(mutation.error);

  const fieldError = (id: string, message?: string) =>
    message ? (
      <p id={id} role="alert" className="text-sm text-danger">
        {message}
      </p>
    ) : null;

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
    >
      <InlineAlert tone="info">{t("profileViewPasswordNotice")}</InlineAlert>

      <div className="space-y-1.5">
        <label htmlFor="profile-current-password" className="block text-sm font-medium">
          {t("profileViewCurrentPassword")}
        </label>
        <PasswordInput
          id="profile-current-password"
          autoComplete="current-password"
          aria-invalid={errors.currentPassword ? true : undefined}
          aria-describedby={errors.currentPassword ? "profile-current-password-error" : undefined}
          {...register("currentPassword")}
        />
        {fieldError("profile-current-password-error", errors.currentPassword?.message)}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="profile-new-password" className="block text-sm font-medium">
          {t("profileViewNewPassword")}
        </label>
        <PasswordInput
          id="profile-new-password"
          autoComplete="new-password"
          aria-invalid={errors.newPassword ? true : undefined}
          aria-describedby={
            errors.newPassword ? `profile-new-password-error ${REQUIREMENTS_ID}` : REQUIREMENTS_ID
          }
          {...register("newPassword")}
        />
        {fieldError("profile-new-password-error", errors.newPassword?.message)}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="profile-confirm-password" className="block text-sm font-medium">
          {t("profileViewConfirmPassword")}
        </label>
        <PasswordInput
          id="profile-confirm-password"
          autoComplete="new-password"
          aria-invalid={errors.confirmPassword ? true : undefined}
          aria-describedby={errors.confirmPassword ? "profile-confirm-password-error" : undefined}
          {...register("confirmPassword")}
        />
        {fieldError("profile-confirm-password-error", errors.confirmPassword?.message)}
      </div>

      <ul id={REQUIREMENTS_ID} aria-label={t("profileViewRequirementsLabel")} className="space-y-1 text-sm">
        {requirements.map((requirement) => (
          <li
            key={requirement.key}
            data-met={requirement.met}
            className={cn("flex items-center gap-2", requirement.met ? "text-success" : "text-muted")}
          >
            {requirement.met ? (
              <Check aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
            ) : (
              <Circle aria-hidden className="size-3.5 shrink-0" />
            )}
            {requirement.label}
            {requirement.met ? <span className="sr-only">{t("profileViewRequirementMet")}</span> : null}
          </li>
        ))}
      </ul>

      {formError ? (
        <InlineAlert tone="danger">{profileErrorText(mutation.error, t, t("profileViewPasswordError"))}</InlineAlert>
      ) : null}

      <Button type="submit" variant="outline" disabled={mutation.isPending}>
        {mutation.isPending ? t("profileViewPasswordSaving") : t("profileViewPasswordSubmit")}
      </Button>
    </form>
  );
}
