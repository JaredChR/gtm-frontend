"use client";

import { useLanguage } from "@/providers/language-provider";
import { cn } from "@/lib/cn";
import type { Language } from "@/i18n";

interface LanguageSwitcherProps {
  className?: string;
}

const OPTIONS: { value: Language; code: string; name: string }[] = [
  { value: "es", code: "ES", name: "Español" },
  { value: "en", code: "EN", name: "English" },
];

/**
 * Control segmentado de idioma. El nombre accesible combina el idioma en su
 * propia lengua y el código visible («Español ES»), y `aria-pressed` comunica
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
            aria-pressed={active}
            onClick={() => setLang(option.value)}
            className={cn(
              "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2.5 text-xs font-semibold transition-colors",
              active
                ? "bg-surface text-foreground shadow-sm"
                : "text-muted hover:text-foreground",
            )}
          >
            <span className="sr-only">{option.name} </span>
            {option.code}
          </button>
        );
      })}
    </div>
  );
}
