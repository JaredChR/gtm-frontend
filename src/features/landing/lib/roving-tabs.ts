/**
 * Índice siguiente en una lista de pestañas con foco itinerante (patrón ARIA
 * tabs): flechas según la orientación, Inicio y Fin, con vuelta al principio.
 * Devuelve `null` si la tecla no mueve la selección.
 */
export function nextTabIndex(
  key: string,
  current: number,
  count: number,
  orientation: "horizontal" | "vertical" = "horizontal",
): number | null {
  const [previous, next] =
    orientation === "horizontal" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
  if (key === previous) return (current - 1 + count) % count;
  if (key === next) return (current + 1) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}
