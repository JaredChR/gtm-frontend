"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

interface SectionLinkProps extends Omit<ComponentProps<typeof Link>, "href"> {
  href: `/#${string}`;
}

/**
 * Enlace a una sección de la portada. Next no vuelve a desplazar cuando la URL
 * ya termina en ese ancla, así que en ese caso se lleva la sección a la vista.
 */
export function SectionLink({ href, onClick, ...props }: SectionLinkProps) {
  return (
    <Link
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const { pathname, hash } = window.location;
        if (`${pathname}${hash}` !== href) return;
        event.preventDefault();
        document.getElementById(hash.slice(1))?.scrollIntoView();
      }}
    />
  );
}
