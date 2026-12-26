"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useInstant } from "@/lib/use-now";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Input, Select } from "@/shared/ui/input";
import type { UserProfile } from "@/types/user";
import { profileErrorText } from "../lib/profile-errors";
import { profileService } from "../lib/profile-service";
import {
  DEFAULT_TIMEZONE,
  deviceTimeZone,
  isValidTimeZone,
  timezoneGroupsFor,
  zoneClock,
  zoneName,
} from "../lib/timezones";

const NAME_ERROR_ID = "profile-display-name-error";
const TIMEZONE_HELP_ID = "profile-timezone-help";
const TIMEZONE_DEVICE_ID = "profile-timezone-device";
const TIMEZONE_ERROR_ID = "profile-timezone-error";

/** Datos personales: nombre visible y zona horaria. */
export function ProfileEditForm({ profile }: { profile: UserProfile }) {
  // `reset()` exige volver a llamar a `register` en cada render; memorizado por
  // React Compiler, el formulario ignoraría lo escrito después del primer envío.
  "use no memo";
  const { t, tf, locale } = useLanguage();
  const { updateUser } = useAuth();
  const queryClient = useQueryClient();
  const now = useInstant();

  // Solo se monta en cliente (tras cargar el perfil), así que el navegador está disponible.
  const device = useMemo(() => deviceTimeZone(), []);
  const savedTimezone = isValidTimeZone(profile.timezone) ? profile.timezone : undefined;
  const initialTimezone = savedTimezone ?? device ?? DEFAULT_TIMEZONE;

  const schema = useMemo(
    () =>
      z.object({
        displayName: z.string().trim().min(1, t("profileViewNameError")).max(120, t("profileViewNameError")),
        timezone: z.string().refine(isValidTimeZone, t("profileViewTimezoneError")),
      }),
    [t],
  );
  type DetailsValues = z.infer<typeof schema>;

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<DetailsValues>({
    resolver: zodResolver(schema),
    defaultValues: { displayName: profile.displayName, timezone: initialTimezone },
  });
  const selectedTimezone = useWatch({ control, name: "timezone" });

  const groups = useMemo(() => {
    const collator = new Intl.Collator(locale);
    return timezoneGroupsFor([savedTimezone, device]).map((group) => ({
      label: t(group.labelKey),
      zones: group.zones
        .map((zone) => ({ id: zone.id, name: zoneName(zone.id, t) }))
        .sort((a, b) => collator.compare(a.name, b.name)),
    }));
  }, [savedTimezone, device, locale, t]);

  const mutation = useMutation({
    mutationFn: (values: DetailsValues) =>
      profileService.updateProfile({ displayName: values.displayName.trim(), timezone: values.timezone }),
    onSuccess: (updated) => {
      if (!updateUser(updated)) return;
      queryClient.setQueryData(["perfil"], updated);
      reset({ displayName: updated.displayName, timezone: updated.timezone ?? initialTimezone });
    },
  });

  // Sin zona guardada, la propuesta (dispositivo) también cuenta como cambio pendiente.
  const hasChanges = isDirty || (!mutation.isSuccess && savedTimezone !== initialTimezone);
  const showDeviceHint = Boolean(device && selectedTimezone !== device);
  const timezoneDescribedBy = [
    TIMEZONE_HELP_ID,
    showDeviceHint ? TIMEZONE_DEVICE_ID : null,
    errors.timezone ? TIMEZONE_ERROR_ID : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
    >
      <div className="space-y-1.5">
        <label htmlFor="profile-display-name" className="block text-sm font-medium">
          {t("profileViewNameLabel")}
        </label>
        <Input
          id="profile-display-name"
          autoComplete="name"
          placeholder={t("profileViewNamePlaceholder")}
          aria-invalid={errors.displayName ? true : undefined}
          aria-describedby={errors.displayName ? NAME_ERROR_ID : undefined}
          {...register("displayName")}
        />
        {errors.displayName ? (
          <p id={NAME_ERROR_ID} role="alert" className="text-sm text-danger">
            {errors.displayName.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="profile-timezone" className="block text-sm font-medium">
          {t("profileViewTimezoneLabel")}
        </label>
        <p id={TIMEZONE_HELP_ID} className="text-sm text-muted">
          {t("profileViewTimezoneHelp")}
        </p>
        <Select
          id="profile-timezone"
          className="tabular-nums"
          aria-invalid={errors.timezone ? true : undefined}
          aria-describedby={timezoneDescribedBy}
          {...register("timezone")}
        >
          {groups.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {now ? `${zone.name} · ${zoneClock(zone.id, now, locale)}` : zone.name}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
        {errors.timezone ? (
          <p id={TIMEZONE_ERROR_ID} role="alert" className="text-sm text-danger">
            {errors.timezone.message}
          </p>
        ) : null}
        {showDeviceHint && device ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p id={TIMEZONE_DEVICE_ID} className="text-sm text-muted">
              {tf("profileViewTimezoneDevice", {
                zone: zoneName(device, t),
                time: now ? zoneClock(device, now, locale) : "",
              })}
            </p>
            <Button
              variant="ghost"
              className="-ml-2 px-2 text-accent-strong"
              onClick={() => setValue("timezone", device, { shouldDirty: true })}
            >
              {t("profileViewTimezoneUseDevice")}
            </Button>
          </div>
        ) : null}
      </div>

      {mutation.isError ? (
        <InlineAlert tone="danger">
          {profileErrorText(mutation.error, t, t("profileViewSaveError"))}
        </InlineAlert>
      ) : null}
      {mutation.isSuccess && !isDirty ? (
        <InlineAlert tone="success">{t("profileViewSaveSuccess")}</InlineAlert>
      ) : null}

      <Button type="submit" disabled={!hasChanges || mutation.isPending}>
        {mutation.isPending ? t("profileViewSaving") : t("profileViewSave")}
      </Button>
    </form>
  );
}
