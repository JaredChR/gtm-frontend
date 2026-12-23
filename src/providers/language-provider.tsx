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
  hour12: boolean;
  setHour12: (enabled: boolean) => void;
  lang: Language;
  /**
   * Locale BCP 47 para `Intl` según el idioma activo. Incluye el reloj elegido
   * (`-u-hc-`), así que no hace falta pasar `hour12` al formatear horas.
   */
  locale: string;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  /** Traduce y sustituye marcadores `{nombre}`. */
  tf: (key: string, values: Record<string, string | number>) => string;
}

const STORAGE_KEY = "gtm_lang";
const CLOCK_KEY = "gtm_clock";
const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("es");
  const [hour12, setClock] = useState(false);

  useEffect(() => {
    // Restaurar las preferencias tras hidratar evita divergencias con el HTML del servidor.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClock(localStorage.getItem(CLOCK_KEY) === "12");
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (stored === "es" || stored === "en") {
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
      hour12,
      setHour12: (enabled) => {
        setClock(enabled);
        localStorage.setItem(CLOCK_KEY, enabled ? "12" : "24");
      },
      lang,
      locale: `${lang === "en" ? "en-US" : "es-CR"}-u-hc-${hour12 ? "h12" : "h23"}`,
      setLang: (next: Language) => {
        setLangState(next);
        localStorage.setItem(STORAGE_KEY, next);
      },
      t,
      tf: (key, values) => format(t(key), values),
    };
  }, [lang, hour12]);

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
