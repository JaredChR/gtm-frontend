"use client";

import { useEffect, useState } from "react";

/**
 * Devuelve `value` solo cuando deja de cambiar durante `delay` ms. Evita una
 * petición a la API por cada tecla en búsquedas; el valor inicial se usa ya.
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
