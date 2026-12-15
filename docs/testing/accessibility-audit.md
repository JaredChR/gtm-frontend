# Auditoría de accesibilidad (`GTM-QA-006`)

- Fecha: 2026-12-14
- Objetivo: WCAG 2.2 AA en tema claro/oscuro, ES/EN, escritorio y móvil.

## Cobertura automatizada

La suite `e2e/a11y.spec.ts` se ejecuta dentro de `pnpm test:e2e:stack` y en el
workflow `E2E` contra la pila real (frontend + API + MySQL):

- `@axe-core/playwright` con etiquetas `wcag2a`, `wcag2aa`, `wcag21a`,
  `wcag21aa` y `wcag22aa` sobre:
  - Públicas: `/`, `/auth/login`, `/auth/registro`, `/terminos` en ES/tema claro
    y `/` en EN/tema oscuro.
  - Autenticadas: `/dashboard`, `/tareas`, detalle de tarea, `/calendario`,
    `/etiquetas` y `/perfil` en ES/tema claro; `/dashboard` en EN/tema oscuro y
    a 320 CSS px.
- Reflow a 320 CSS px sin desbordamiento horizontal en `/`, `/auth/login`,
  `/dashboard`, `/tareas`, `/calendario` y `/perfil`.
- Enlace «Saltar al contenido principal» como primer foco con teclado, foco
  visible y transferencia de foco a `<main id="contenido-principal">`.
- Errores de login asociados con `aria-describedby` y `aria-invalid`.
- `prefers-reduced-motion: reduce` reduce animaciones/transiciones a ≤ 1 ms.
- Cambio de idioma actualiza `html[lang]` y los nombres accesibles de controles
  (tema, mostrar/ocultar contraseña, volver arriba).

## Hallazgos corregidos

- Contraste insuficiente en la landing (textos `orange-600` sobre blanco y
  fondo `orange-500` con texto blanco); se usaron tokens semánticos
  `--accent-strong`/`--accent`.
- Las variantes `dark:` de Tailwind no seguían `data-theme`; se declaró
  `@custom-variant dark` para respetar el tema guardado y evitar mezclas de
  contraste en tema oscuro.
- Botones de día del calendario con nombre accesible sin el texto visible del
  número de día (`WCAG 2.5.3`).
- Cabeceras públicas y privadas sin reflow a 320 px; ahora envuelven navegación
  y controles, manteniendo objetivos táctiles de 44 px en controles principales.
- Ausencia de enlace de salto al contenido principal y de asociación explícita
  de errores en formularios de autenticación y tareas.
- Etiquetas accesibles de tema/scroll sin traducir en inglés.

## Verificación manual pendiente / residual

La auditoría automática no acredita conformidad por sí sola. Antes de declarar
`GTM-QA-006` cerrada al 100 % se requiere verificación manual documentada en
Windows con:

1. NVDA + navegador (recorrido de login, creación de tarea, calendario y perfil).
2. Zoom de texto al 200 % y zoom de navegador en escritorio.
3. Pruebas táctiles en móvil real y ambos temas.
4. Revisión de orden de foco en flujos con modales/errores y lectores de
   pantalla sobre estados `aria-live`/`role=alert`.

Estas comprobaciones requieren intervención humana/dispositivo y quedan como
riesgo residual documentado.
