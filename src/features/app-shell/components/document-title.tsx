"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useLanguage } from "@/providers/language-provider";
import { pageTitleKey } from "../lib/page-titles";

/**
 * Mantiene el título del documento en el idioma de la interfaz. Next.js
 * aplica el título de `metadata` al navegar; un observador del `<head>`
 * vuelve a imponer el título traducido.
 */
export function DocumentTitle() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const key = pageTitleKey(pathname);
  const title = key ? `${t(key)} — GTM` : null;

  useEffect(() => {
    if (!title) return;
    const apply = () => {
      if (document.title !== title) document.title = title;
    };
    apply();
    // Next.js escribe el título de `metadata` de forma asíncrona (carga
    // inicial y navegación); se reaplica si lo cambia. Asignar el mismo valor
    // no dispara mutaciones, así que no hay bucle.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [title]);

  return null;
}
