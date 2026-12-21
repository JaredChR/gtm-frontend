/**
 * Iconos de los repositorios, dibujados con el trazo de las ilustraciones de
 * margen. Decorativos: el nombre del repositorio acompaña siempre al icono.
 */
const base = {
  "aria-hidden": true,
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Frontend: ventana del navegador con la agenda dentro. */
export function FrontendSketch({ className }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path
        d="M6.5 11.5q-.4-4.6 4.2-4.8 13.6-.6 27.4 0 4.1.3 4 4.6l-.3 23.9q0 4.4-4.3 4.5-13.4.4-26.9-.1-4.1-.2-4.1-4.6Z"
        className="fill-surface"
      />
      <path d="M7 15.6q17.6-.9 35 .1" />
      <path d="M11.4 11.3h.1m3.7-.1h.1m3.6.1h.1" strokeWidth="2.8" />
      <path d="m11.6 23.4 2.3 2.4 4.6-5.4" className="stroke-accent" strokeWidth="2.6" />
      <path d="M22.6 23.6q6.8-.5 14 .1" />
      <path d="M12.2 30q2.7-.4 5.6.1.3 2.9-.1 5.5-2.8.3-5.5-.1-.4-2.8 0-5.5Z" />
      <path d="M22.6 32.8q4.9-.4 9.7.1" />
    </svg>
  );
}

/** Backend: base de datos que recibe y responde peticiones. */
export function BackendSketch({ className }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path
        d="M7.5 12.4v22.1q.3 4.3 12.4 4.5 12-.2 12.6-4.4l-.1-22.2"
        className="fill-surface"
      />
      <path d="M7.5 12.4q.4-4.4 12.5-4.6 12.1.3 12.4 4.6-.4 4.3-12.4 4.5-12.2-.2-12.5-4.5Z" className="fill-surface" />
      <path d="M7.6 20.3q.6 4.2 12.4 4.4 11.8-.2 12.4-4.4M7.6 27.6q.6 4.2 12.4 4.4 11.8-.2 12.4-4.4" />
      <path d="M36.2 21.6q3-.2 6 .1m-2.7-3.1 3 3-3 3" className="stroke-accent" strokeWidth="2.4" />
      <path d="M42.2 30.6q-3 .2-6-.1m2.7-3 -3 3 3 3" className="stroke-accent" strokeWidth="2.4" />
    </svg>
  );
}
