"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { TaskListContainer } from "./task-list-container";

/**
 * Traduce los parámetros de URL (`q`, `etiqueta`) a filtros. La materia se
 * controla desde la URL para que la barra lateral y el filtro coincidan; la
 * clave solo remonta el listado cuando llega otra búsqueda global.
 */
export function TaskListRoute() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const q = params.get("q") ?? "";
  const etiqueta = params.get("etiqueta") ?? undefined;

  return (
    <TaskListContainer
      key={q}
      initialSearch={q}
      etiquetaId={etiqueta}
      onEtiquetaChange={(id) => {
        const next = new URLSearchParams(params.toString());
        if (id) next.set("etiqueta", id);
        else next.delete("etiqueta");
        const query = next.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
      }}
    />
  );
}
