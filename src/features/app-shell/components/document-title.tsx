"use client";

import { usePathname } from "next/navigation";
import { useDocumentTitle } from "@/lib/use-document-title";
import { useLanguage } from "@/providers/language-provider";
import { pageTitleKey } from "../lib/page-titles";

/**
 * Mantiene el título del documento en el idioma de la interfaz.
 */
export function DocumentTitle() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const key = pageTitleKey(pathname);
  const title = key ? `${t(key)} — GTM` : null;

  useDocumentTitle(title);

  return null;
}
