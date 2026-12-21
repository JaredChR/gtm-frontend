/** Pequeños dibujos de margen, a dos tintas, como los de la portada. */
export function AgendaSketch({ page }: { page: "tasks" | "calendar" | "labels" | "profile" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 96 88"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.2"
      className="w-14 shrink-0 sm:w-20"
    >
      {page === "tasks" && (
        <g transform="rotate(-8 46 45)">
          <path d="M19 16h51v62H19z" className="fill-secondary" />
          <path d="M14 11q29 2 51 0v62H14z" className="fill-surface" />
          <path d="M25 7v10m14-10v10M53 7v10M22 28h8v8h-8zm0 15h8v8h-8zm0 15h8v8h-8zM37 32h19M37 47h13M37 62h7" />
          <path d="m21 30 5 5 9-11m-14 22 5 4 8-10" className="stroke-success" strokeWidth="3" />
          <path d="m49 69 4-14 29-29q5-1 8 8L61 63z" className="fill-accent" />
          <path d="m49 69 4-14 8 8zM76 32l8 8" className="fill-surface" />
        </g>
      )}
      {page === "calendar" && (
        <g transform="rotate(6 48 44)">
          <path d="M17 16h62l9 56H26z" className="fill-secondary" />
          <path d="M17 16h62l-8 56H8z" className="fill-surface" />
          <path d="M17 16h62l-2 15H15z" className="fill-accent" />
          <path d="M29 21q-3-21 6-12m27 12q-3-21 6-12M25 42h4m10 0h4m10 0h4M23 54h4m10 0h4m10 0h4" />
          <path d="M59 47c-11-8-25 15-9 15s19-20 2-17" className="stroke-accent" />
          <path d="M6 21 2 17m7-4L7 6m77 8 6-6" />
        </g>
      )}
      {page === "labels" && (
        <>
          <path d="M21 68 12 25l12-16 18 9 9 44Z" className="fill-secondary" />
          <path d="M24 65 39 16l18-9 10 18-15 49Z" className="fill-accent" />
          <path d="m24 63 41-35 20 1 1 20-43 32Z" className="fill-surface" />
          <path d="m39 61 23-18m-17 25 15-12" className="stroke-secondary" />
          <g className="fill-surface">
            <circle cx="26" cy="23" r="4" />
            <circle cx="53" cy="21" r="4" />
            <circle cx="75" cy="39" r="4" />
          </g>
        </>
      )}
      {page === "profile" && (
        <g transform="rotate(-6 48 44)">
          <path d="M14 23h73v52H14z" className="fill-secondary" />
          <path d="M9 18h73v52H9z" className="fill-surface" />
          <path d="M38 8h15v19H38z" className="fill-accent" />
          <path d="M18 60q10-25 24 0z" className="fill-secondary-soft" />
          <circle cx="30" cy="41" r="8" className="fill-accent-soft" />
          <path d="M50 40h22m-22 9h15m-15 9h9" />
          <path d="m67 58 5 5 14-17" strokeWidth="4" className="stroke-success" />
        </g>
      )}
    </svg>
  );
}
