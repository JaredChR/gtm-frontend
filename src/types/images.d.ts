// `next-env.d.ts` no se versiona y solo existe tras `next build` o `next dev`;
// sin esto, comprobar los tipos en un clon limpio no reconoce los SVG importados.
/// <reference types="next/image-types/global" />
