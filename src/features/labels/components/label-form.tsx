"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Pipette } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";
import { z } from "zod";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import type { Label } from "@/types/label";
import { isLabelDuplicateError, labelErrorText } from "../lib/label-errors";
import type { GuardarEtiquetaInput } from "../lib/label-service";
import {
  COLOR_PATTERN,
  LABEL_NAME_MAX,
  LABEL_PALETTE,
  findPaletteColor,
  isSameLabelName,
} from "../lib/label-palette";

const CUSTOM = "custom";

interface LabelFormProps {
  /** Materia a editar; sin ella el formulario crea una nueva. */
  label?: Label;
  defaultColor: string;
  /** Nombres de las demás materias, para avisar de duplicados antes de enviar. */
  takenNames: string[];
  onSubmit: (input: GuardarEtiquetaInput) => Promise<void>;
  onCancel: () => void;
}

/**
 * Nombre y color de una materia. El color se elige entre una paleta probada
 * en ambos temas (radios con nombre accesible y marca visible) o, como
 * alternativa, con el selector nativo.
 */
export function LabelForm({ label, defaultColor, takenNames, onSubmit, onCancel }: LabelFormProps) {
  const { t, tf } = useLanguage();
  const id = useId();
  const fieldId = (name: string) => `${id}-${name}`;
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z
        .object({
          nombre: z
            .string()
            .trim()
            .min(1, t("labelsViewNameRequired"))
            .max(LABEL_NAME_MAX, t("labelsViewNameTooLong"))
            .refine((name) => !takenNames.some((taken) => isSameLabelName(taken, name)), {
              message: t("labelsViewNameDuplicate"),
            }),
          swatch: z.string(),
          custom: z.string(),
        })
        .superRefine((values, ctx) => {
          if (values.swatch === CUSTOM && !COLOR_PATTERN.test(values.custom)) {
            ctx.addIssue({ code: "custom", path: ["custom"], message: t("labelsViewColorInvalid") });
          }
        }),
    [t, takenNames],
  );
  type Values = z.infer<typeof schema>;

  const initialColor = label?.color ?? defaultColor;
  const initialPalette = findPaletteColor(initialColor);
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      nombre: label?.name ?? "",
      swatch: initialPalette ? initialPalette.hex : CUSTOM,
      custom: COLOR_PATTERN.test(initialColor) ? initialColor.toLowerCase() : "#3c7fc4",
    },
  });

  const [nombre, swatch, custom] = useWatch({ control, name: ["nombre", "swatch", "custom"] });
  const isCustom = swatch === CUSTOM;
  const previewColor = isCustom ? custom : swatch;
  const selectedName = isCustom ? t("labelsViewColorCustom") : t(findPaletteColor(swatch)?.key ?? "");

  const submit = handleSubmit(async (values) => {
    setServerError(null);
    const colorHex = (values.swatch === CUSTOM ? values.custom : values.swatch).toUpperCase();
    try {
      await onSubmit({ nombre: values.nombre, colorHex });
    } catch (error) {
      if (isLabelDuplicateError(error)) {
        setError("nombre", { message: t("labelsViewNameDuplicate") }, { shouldFocus: true });
        return;
      }
      setServerError(labelErrorText(error, t, t("labelsViewSaveError")));
    }
  });

  const nameError = errors.nombre?.message;
  const colorError = errors.custom?.message;
  const editing = Boolean(label);

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor={fieldId("nombre")} className="block text-sm font-medium">
          {t("labelsViewNameLabel")}
        </label>
        <Input
          id={fieldId("nombre")}
          data-autofocus
          autoComplete="off"
          maxLength={LABEL_NAME_MAX}
          placeholder={t("labelsViewNamePlaceholder")}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? fieldId("nombre-error") : undefined}
          {...register("nombre")}
        />
        {nameError ? (
          <p id={fieldId("nombre-error")} role="alert" className="text-sm text-danger">
            {nameError}
          </p>
        ) : null}
      </div>

      <fieldset className="space-y-2" aria-describedby={fieldId("color-selected")}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <legend className="text-sm font-medium">{t("labelsViewColorLegend")}</legend>
          <p id={fieldId("color-selected")} className="text-xs text-muted">
            {tf("labelsViewColorSelected", { color: selectedName })}
          </p>
        </div>
        <div className="-mx-1.5 grid grid-cols-5 justify-items-start gap-y-1 min-[400px]:flex min-[400px]:flex-wrap min-[400px]:gap-0.5">
          {LABEL_PALETTE.map((color) => (
            <Swatch key={color.hex} value={color.hex} color={color.hex} name={t(color.key)} register={register("swatch")} />
          ))}
          <Swatch
            value={CUSTOM}
            color={isCustom ? custom : undefined}
            name={t("labelsViewColorCustom")}
            register={register("swatch")}
          />
        </div>
        {isCustom ? (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <input
              id={fieldId("custom")}
              type="color"
              aria-invalid={colorError ? true : undefined}
              aria-describedby={colorError ? fieldId("custom-error") : undefined}
              className="h-11 w-16 cursor-pointer rounded-lg border border-border-strong bg-surface p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              {...register("custom")}
            />
            <label htmlFor={fieldId("custom")} className="text-sm">
              {t("labelsViewColorCustomPick")}
            </label>
          </div>
        ) : null}
        {colorError ? (
          <p id={fieldId("custom-error")} role="alert" className="text-sm text-danger">
            {colorError}
          </p>
        ) : null}
      </fieldset>

      <div className="rounded-lg border border-border bg-background px-3 py-2.5">
        <p className="text-xs text-muted">{t("labelsViewPreview")}</p>
        <p className="mt-1 flex min-w-0 items-center gap-2 text-sm font-medium">
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-full ring-1 ring-inset ring-black/10"
            style={{ backgroundColor: COLOR_PATTERN.test(previewColor) ? previewColor : undefined }}
          />
          <span className={cn("truncate", !nombre?.trim() && "font-normal text-subtle")}>
            {nombre?.trim() || t("labelsViewPreviewPlaceholder")}
          </span>
        </p>
      </div>

      {serverError ? <InlineAlert tone="danger">{serverError}</InlineAlert> : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel}>
          {t("labelsViewCancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? t(editing ? "labelsViewSaving" : "labelsViewCreating")
            : t(editing ? "labelsViewSaveSubmit" : "labelsViewCreateSubmit")}
        </Button>
      </div>
    </form>
  );
}

interface SwatchProps {
  value: string;
  /** Color de relleno; sin él se muestra la opción «Personalizado» con un cuentagotas. */
  color?: string;
  name: string;
  register: UseFormRegisterReturn;
}

/**
 * Radio nativo con área de 44 px. Seleccionado = anillo del color del texto
 * + marca blanca (≥ 3.8:1 sobre todos los colores de la paleta), no solo color.
 */
function Swatch({ value, color, name, register }: SwatchProps) {
  const filled = Boolean(color && COLOR_PATTERN.test(color));
  return (
    <label className="flex size-11 cursor-pointer items-center justify-center" title={name}>
      <input type="radio" value={value} className="peer sr-only" {...register} />
      <span className="sr-only">{name}</span>
      <span
        aria-hidden
        className={cn(
          "flex size-8 items-center justify-center rounded-full",
          filled
            ? "border border-black/15 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
            : "border-2 border-dashed border-border-strong text-muted",
          "peer-checked:ring-2 peer-checked:ring-foreground peer-checked:ring-offset-2 peer-checked:ring-offset-surface",
          "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[5px] peer-focus-visible:outline-accent",
        )}
        style={filled ? { backgroundColor: color } : undefined}
      >
        {filled ? (
          <Check className="size-4 text-white" strokeWidth={3} />
        ) : (
          <Pipette className="size-4" />
        )}
      </span>
    </label>
  );
}
