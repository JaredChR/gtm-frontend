"use client";

import Image from "next/image";
import { useLanguage } from "@/providers/language-provider";
import { cn } from "@/lib/cn";
import type { Language } from "@/i18n";
import spainFlag from "@/shared/brand/flags/es.svg";
import usFlag from "@/shared/brand/flags/us.svg";

interface LanguageSwitcherProps {
  className?: string;
}

const OPTIONS: { value: Language; code: string; name: string; flag: typeof spainFlag }[] = [
  { value: "es", code: "ES", name: "Español", flag: spainFlag },
  { value: "en", code: "EN", name: "English", flag: usFlag },
];

/**
 * Control segmentado de idioma. El nombre accesible combina el idioma en su
 * propia lengua y el código («Español ES»), y `aria-pressed` comunica
 * la opción activa sin depender del color.
 */
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn("inline-flex rounded-lg border border-border bg-muted-soft p-0.5", className)}
    >
      {OPTIONS.map((option) => {
        const active = lang === option.value;
        return (
          <button
            key={option.value}
            type="button"
            lang={option.value}
            aria-label={`${option.name} ${option.code}`}
            title={option.name}
            aria-pressed={active}
            onClick={() => setLang(option.value)}
            className={cn(
              "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2 text-xs transition-colors",
              active
                ? "bg-surface font-semibold text-foreground shadow-sm"
                : "font-medium text-muted hover:bg-surface/60 hover:text-foreground",
            )}
          >
            <Image
              src={option.flag}
              alt=""
              width={32}
              height={24}
              loading="eager"
              className="h-6 w-8 shrink-0 rounded-[3px] ring-1 ring-black/15 dark:ring-white/20"
            />
            <span data-code>{option.code}</span>
          </button>
        );
      })}
    </div>
  );
}
