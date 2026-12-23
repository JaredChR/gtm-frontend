export function SketchNumber({ number, className }: { number: number; className: string }) {
  return (
    <span className={`inline-grid shrink-0 place-items-center font-semibold text-accent ${className}`}>
      <svg
        aria-hidden
        className="absolute inset-0 size-full"
        viewBox="0 0 44 44"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <path d="M32 6C15-4-4 19 5 33s41 4 35-17C36 5 21 1 11 8" />
      </svg>
      {number}
    </span>
  );
}

/** Ilustraciones de margen: solo decorativas, con tinta y papel del tema. */
export function StudyBreak({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 310 260"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="152" cy="222" rx="134" ry="11" stroke="none" className="fill-foreground/10" />
      <g transform="rotate(-6 150 200)">
        <path d="M46 162h202l18 17-4 38H48c-28 0-31-55-2-55Z" className="fill-secondary" />
        <path d="M87 177q-12 16-1 34h178q-7-15 1-34Z" className="fill-surface" />
        <path d="M93 184h110m-76 17h133m-83-10h71M54 169q-13 21-3 40" strokeWidth="1.6" />
        <path d="M217 191h20l-2 37-10-8-10 7Z" className="fill-accent" />
      </g>
      <g transform="rotate(6 150 150)">
        <path d="M45 118h197c25 0 25 46 1 46H45l-10-7 6-31Z" className="fill-accent" />
        <path d="M35 124h169q12 14 0 33H35q8-15 0-33Z" className="fill-surface" />
        <path
          d="M42 131h78m-76 8h148m-75 10h83m27-24q10 14 2 31m6-30q9 13 2 29"
          strokeWidth="1.7"
        />
      </g>
      <path d="M87 119q88-17 151-13l18 14q-76 0-162 17Z" className="fill-success-soft" />
      <path d="m88 119 7 18 161-17-4-13Z" className="fill-surface" />
      <path d="M90 119q73-10 161-12m-148 17 72-8" strokeWidth="2" />
      {/* Taza y vapor */}
      <path d="M182 64c54-19 46 41-3 38l5-11c28-1 30-29 0-17Z" className="fill-surface" />
      <path d="M94 51q-1 63 27 70 24 6 49-3 20-8 20-67Z" className="fill-surface" />
      <ellipse cx="142" cy="51" rx="48" ry="11" className="fill-surface" />
      <path d="M103 56q30-16 78-1-33 12-78 1Z" fill="currentColor" stroke="none" />
      <path d="M107 69q2 27 14 39m9-73c-16-13 9-16 0-28m22 26c-9-8 8-16 3-23" strokeWidth="2.5" />
      <path d="M133 83q12 11 25-1m-25-9v2m24-3v2" />
      <path
        d="m62 72-16-8m25-6-9-19m169 37 15-6m-20-7 12-15"
        className="stroke-accent"
        strokeWidth="4"
      />
      <path
        d="M265 23q1 16 14 18-13 2-14 17-3-14-14-17 12-3 14-18ZM36 84q1 10 10 12-8 1-10 11-1-9-10-11 9-1 10-12Z"
        strokeWidth="2"
      />
    </svg>
  );
}

export function PaperPlane({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 275"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M8 242c82 35 189-10 137-52-48-40-102 75 10 60 61-9 113-58 56-122"
        strokeDasharray="8 10"
        strokeWidth="2.6"
      />
      <g transform="rotate(-10 200 85)">
        <path d="M95 68 293 28l-72 126-37-48-32 22 3-41Z" className="fill-surface" />
        <path d="m155 87 138-59-109 78-32 22Z" className="fill-accent" />
        <path d="m293 28-124 70-17 30 32-22m-15-8 15 8 37 48" />
        <path d="m192 107 26 33m-103-72 37 12m11 11 12-6" strokeWidth="1.5" />
      </g>
      <path
        d="M83 44q-4 23-21 26 18 2 21 24 2-21 20-24-18-3-20-26Zm191 103q-3 16-16 18 13 2 16 19 2-15 16-19-14-2-16-18Z"
        className="fill-accent stroke-accent"
      />
      <path d="m124 122-41 21m51-10-26 21m-66-8 5 14m-10-4 15-5m61-126 6 13m-10-3 15-7" />
    </svg>
  );
}

export function RecoveryLetter({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 310 260"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="157" cy="237" rx="112" ry="8" stroke="none" className="fill-foreground/10" />
      <g transform="rotate(-6 155 140)">
        <path
          d="M46 102 142 23q12-10 24 0l98 79-2 117H47Z"
          className="fill-secondary"
        />
        <path d="m65 97 86-68m19 3 62 51" strokeWidth="1.5" />
        {/* Hoja doblada con la llave */}
        <path d="M74 193 72 49l137-3 28 27-2 120Z" className="fill-surface" />
        <path d="m209 46 1 28 27-1Z" className="fill-secondary-soft" />
        <g transform="rotate(-12 155 103)">
          <path
            d="M145 94c-11-28-52-16-46 13 5 24 39 25 46 1h27v10h12v-10h8v7h11V94Z"
            className="fill-accent"
          />
          <circle cx="115" cy="101" r="6" className="fill-surface" />
          <path d="M131 86q5 1 8 7m12 7h40" strokeWidth="1.8" />
        </g>
        <path d="m103 141 100-2m-79 13 58-1" strokeWidth="2" />
        {/* Solapas del sobre */}
        <path
          d="m46 102 110 71 108-71-1 115q0 9-9 9l-197 1q-10 0-10-10Z"
          className="fill-accent"
        />
        <path d="m49 224 91-62q15-10 30 0l91 62" className="fill-accent" />
        <path d="m64 221 78-53m33 5 55 38m-177-94 1 64m201-30 1-33" strokeWidth="1.6" />
      </g>
      <path
        d="M36 44q2 20 19 23-16 1-19 23-2-20-18-23 16-3 18-23Zm246 99q1 13 12 15-10 1-12 15-1-13-12-15 11-2 12-15Z"
        className="fill-surface"
      />
      <path
        d="m251 48 12-21m0 33 21-9M26 178l-13 5m18 8-11 15"
        className="stroke-accent"
        strokeWidth="4"
      />
    </svg>
  );
}

export function Underline() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 19"
      preserveAspectRatio="none"
      className="absolute -bottom-[0.09em] left-0 h-[0.21em] w-full fill-accent"
    >
      <path d="M1 13C62-1 221-6 298 10c3 1 1 5-3 5C192 3 94 10 6 18c-5 1-8-3-5-5Z" />
    </svg>
  );
}

/** Hoja de agenda en blanco que hace de cero en la página 404. */
export function LostPage({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 150 180"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(-7 75 90)">
        <path d="m33 32 91-3 5 126-92 5Z" className="fill-accent" />
        <path d="M23 24q46-5 92-3l3 93-29 32-64 2Z" className="fill-surface" />
        <path d="m118 114-30 2 1 30Z" className="fill-accent-soft" />
        <path d="M42 13v21m28-22v21m28-21v21" />
        <path d="M53 68q3-17 19-16 18 2 16 17-2 11-16 17v10m0 15v1" strokeWidth="8" />
        <path d="M37 130q11-7 19 0t17-1" strokeWidth="3" />
      </g>
    </svg>
  );
}
