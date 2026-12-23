"use client";

import { useEffect } from "react";

/**
 * Fija el título del documento desde el cliente. Next.js aplica el título de
 * `metadata` al navegar; un observador del `<head>` vuelve a imponer este.
 */
export function useDocumentTitle(title: string | null) {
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
}
