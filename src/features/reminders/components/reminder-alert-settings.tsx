"use client";

import { BellPlus, Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { playChime, setSoundEnabled, soundEnabled } from "../lib/reminder-alert";

/** Sonido y notificaciones del sistema. Se monta solo en el navegador. */
export function ReminderAlertSettings() {
  const { t } = useLanguage();
  const [sound, setSound] = useState(soundEnabled);
  const [permission, setPermission] = useState(() =>
    typeof Notification === "undefined" ? "unsupported" : Notification.permission,
  );
  const Icon = sound ? Volume2 : VolumeX;

  return (
    <div className="-ml-2 flex flex-wrap items-center">
      <Button
        variant="ghost"
        className="px-2 text-muted"
        aria-pressed={sound}
        onClick={() => {
          setSoundEnabled(!sound);
          setSound(!sound);
          // Al activarlo suena una vez, para saber cómo avisará.
          if (!sound) void playChime();
        }}
      >
        <Icon aria-hidden className="size-4" />
        {t(sound ? "reminderSoundOn" : "reminderSoundOff")}
      </Button>
      {permission === "default" ? (
        <Button
          variant="ghost"
          className="px-2 text-accent-strong"
          onClick={async () => setPermission(await Notification.requestPermission())}
        >
          <BellPlus aria-hidden className="size-4" />
          {t("reminderNotifyEnable")}
        </Button>
      ) : null}
      {permission === "denied" ? <p className="px-2 text-xs text-muted">{t("reminderNotifyDenied")}</p> : null}
    </div>
  );
}
