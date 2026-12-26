"use client";

import { Checkbox } from "@/shared/ui/input";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { routes } from "@/config/routes";
import { authService } from "@/features/auth/lib/auth-service";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Dialog } from "@/shared/ui/dialog";
import { PasswordInput } from "@/shared/ui/password-input";
import { isWrongPasswordError, profileErrorText } from "../lib/profile-errors";

const ERROR_ID = "delete-account-error";

/**
 * Zona de peligro: explica lo que se pierde y abre un diálogo de alerta que
 * exige la contraseña actual y una confirmación explícita.
 */
export function DeleteAccountForm() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="space-y-4 rounded-xl border border-danger/30 p-4 sm:p-5">
        <p className="text-sm text-pretty">{t("profileViewDeleteLoses")}</p>
        <Button
          variant="outline"
          className="border-danger/60 text-danger hover:border-danger hover:bg-danger-soft"
          onClick={() => setOpen(true)}
        >
          {t("profileViewDeleteOpen")}
        </Button>
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        role="alertdialog"
        title={t("profileViewDeleteDialogTitle")}
        description={t("profileViewDeleteDialogDescription")}
        closeLabel={t("profileViewClose")}
      >
        {/* El formulario solo existe con el diálogo abierto: al cerrarlo se descarta lo escrito. */}
        <DeleteAccountDialogForm onCancel={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function DeleteAccountDialogForm({ onCancel }: { onCancel: () => void }) {
  const router = useRouter();
  const { logout } = useAuth();
  const { t } = useLanguage();
  const passwordRef = useRef<HTMLInputElement>(null);
  const checkboxRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<{ text: string; password: boolean; confirm: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!confirmed || !password) {
      setError({ text: t("profileViewDeleteValidation"), password: !password, confirm: !confirmed });
      (password ? checkboxRef : passwordRef).current?.focus();
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await authService.deleteAccount(password);
      await logout("closed");
      router.replace(routes.public.home);
      router.refresh();
    } catch (err) {
      setLoading(false);
      if (isWrongPasswordError(err)) {
        setError({ text: t("profileViewDeleteWrongPassword"), password: true, confirm: false });
        // El foco vuelve al campo con el texto seleccionado para reescribirlo.
        passwordRef.current?.focus();
        passwordRef.current?.select();
        return;
      }
      setError({ text: profileErrorText(err, t, t("profileViewDeleteError")), password: false, confirm: false });
    }
  };

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="delete-account-password" className="block text-sm font-medium">
          {t("profileViewDeletePassword")}
        </label>
        <PasswordInput
          id="delete-account-password"
          autoComplete="current-password"
          data-autofocus
          ref={passwordRef}
          value={password}
          aria-invalid={error?.password ? true : undefined}
          aria-describedby={error ? ERROR_ID : undefined}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
        <Checkbox
          ref={checkboxRef}
          tone="danger"
          checked={confirmed}
          aria-invalid={error?.confirm ? true : undefined}
          aria-describedby={error ? ERROR_ID : undefined}
          onChange={(event) => setConfirmed(event.target.checked)}
          className="mt-0.5"
        />
        <span className="text-pretty">{t("profileViewDeleteConfirm")}</span>
      </label>
      {error ? (
        <InlineAlert tone="danger" id={ERROR_ID}>
          {error.text}
        </InlineAlert>
      ) : null}
      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel} disabled={loading}>
          {t("profileViewCancel")}
        </Button>
        <Button type="submit" variant="danger" disabled={loading}>
          {loading ? t("profileViewDeleting") : t("profileViewDeleteSubmit")}
        </Button>
      </div>
    </form>
  );
}
