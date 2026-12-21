"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { format, messages, type Language } from "@/i18n";

interface LanguageContextValue {
  lang: Language;
  /** Locale BCP 47 para `Intl` según el idioma activo. */
  locale: string;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  /** Traduce y sustituye marcadores `{nombre}`. */
  tf: (key: string, values: Record<string, string | number>) => string;
}

const STORAGE_KEY = "gtm_lang";
const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("es");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (stored === "es" || stored === "en") {
      // Restaurar la preferencia tras hidratar evita divergencias con el HTML del servidor.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLangState(stored);
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const value = useMemo<LanguageContextValue>(() => {
    const t = (key: string) => messages[lang][key] || key;
    return {
      lang,
      locale: lang === "en" ? "en-US" : "es-CR",
      setLang: (next: Language) => {
        setLangState(next);
        localStorage.setItem(STORAGE_KEY, next);
      },
      t,
      tf: (key, values) => format(t(key), values),
    };
  }, [lang]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage debe usarse dentro de LanguageProvider");
  }
  return ctx;
}
