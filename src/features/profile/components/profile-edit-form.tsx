"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { translateApiError } from "@/lib/translate-api-error";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import type { UserProfile } from "@/types/user";
import { profileService } from "../lib/profile-service";

const COMMON_TIMEZONES = [
  "America/Costa_Rica",
  "America/Mexico_City",
  "America/Bogota",
  "America/Lima",
  "America/Santiago",
  "America/Argentina/Buenos_Aires",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Europe/Madrid",
  "Europe/London",
  "UTC",
];

export function ProfileEditForm({ profile }: { profile: UserProfile }) {
  const { t } = useLanguage();
  const { updateUser } = useAuth();
  const queryClient = useQueryClient();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const timezoneOptions = useMemo(() => {
    const base = [...COMMON_TIMEZONES];
    if (profile.timezone && !base.includes(profile.timezone)) {
      base.unshift(profile.timezone);
    }
    return base;
  }, [profile.timezone]);

  const schema = useMemo(
    () =>
      z.object({
        displayName: z
          .string()
          .trim()
          .min(1, t("profileValidationName"))
          .max(120, t("profileValidationName")),
        timezone: z.string().min(1, t("profileValidationTimezone")),
      }),
    [t],
  );

  type EditValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: profile.displayName,
      timezone: profile.timezone ?? "America/Costa_Rica",
    },
  });

  const mutation = useMutation({
    mutationFn: (values: EditValues) =>
      profileService.updateProfile({
        displayName: values.displayName.trim(),
        timezone: values.timezone,
      }),
    onSuccess: (updated) => {
      setError(null);
      setSuccess(true);
      updateUser(updated);
      queryClient.setQueryData(["perfil"], updated);
      reset({
        displayName: updated.displayName,
        timezone: updated.timezone ?? "America/Costa_Rica",
      });
    },
    onError: (err) => {
      setSuccess(false);
      setError(
        err instanceof Error
          ? translateApiError(err.message, t)
          : t("profileSaveError"),
      );
    },
  });

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
          {t("profileEditTitle")}
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          {t("profileEditDescription")}
        </p>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit((values) => {
            setSuccess(false);
            mutation.mutate(values);
          })}
          className="space-y-3"
          noValidate
        >
          <div className="space-y-1">
            <label
              htmlFor="profile-display-name"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              {t("profileDisplayNameLabel")}
            </label>
            <Input
              id="profile-display-name"
              autoComplete="name"
              placeholder={t("profileDisplayNamePlaceholder")}
              aria-describedby={errors.displayName ? "profile-display-name-error" : undefined}
              {...register("displayName")}
            />
            {errors.displayName ? (
              <p
                id="profile-display-name-error"
                role="alert"
                className="text-sm font-medium text-[var(--danger)]"
              >
                {errors.displayName.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-1">
            <label
              htmlFor="profile-timezone"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              {t("profileTimezone")}
            </label>
            <select
              id="profile-timezone"
              aria-invalid={errors.timezone ? true : undefined}
              aria-describedby={
                errors.timezone
                  ? "profile-timezone-help profile-timezone-error"
                  : "profile-timezone-help"
              }
              className="min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              {...register("timezone")}
            >
              {timezoneOptions.map((timezone) => (
                <option key={timezone} value={timezone}>
                  {timezone}
                </option>
              ))}
            </select>
            <p id="profile-timezone-help" className="text-xs text-[var(--text-secondary)]">
              {t("profileTimezoneHelp")}
            </p>
            {errors.timezone ? (
              <p
                id="profile-timezone-error"
                role="alert"
                className="text-sm font-medium text-[var(--danger)]"
              >
                {errors.timezone.message}
              </p>
            ) : null}
          </div>
          {error ? (
            <p role="alert" className="text-sm font-medium text-[var(--danger)]">
              {error}
            </p>
          ) : null}
          {success ? (
            <p role="status" className="text-sm font-medium text-[var(--success)]">
              {t("profileSaveSuccess")}
            </p>
          ) : null}
          <Button type="submit" className="min-h-11" disabled={mutation.isPending}>
            {mutation.isPending ? t("profileSaving") : t("profileSaveButton")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
