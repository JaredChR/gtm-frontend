import { cn } from "@/lib/cn";

/** Iniciales visibles a partir del nombre (o del correo si no hay nombre). */
export function initialsOf(name?: string | null, email?: string | null) {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length > 0) {
    return words
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toLocaleUpperCase();
  }
  return (email ?? "?").trim().charAt(0).toLocaleUpperCase() || "?";
}

const sizes = {
  sm: "size-9 text-sm",
  md: "size-11 text-base",
  lg: "size-16 text-2xl",
};

interface MonogramProps {
  name?: string | null;
  email?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}

/**
 * Monograma de la cuenta: iniciales sobre el acento suave. Es decorativo; el
 * nombre siempre aparece como texto junto a él.
 */
export function Monogram({ name, email, size = "sm", className }: MonogramProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full bg-accent-soft font-semibold tracking-tight text-accent-strong ring-1 ring-inset ring-accent/20",
        sizes[size],
        className,
      )}
    >
      {initialsOf(name, email)}
    </span>
  );
}
