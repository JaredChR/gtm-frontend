# Auditoría de accesibilidad (`GTM-QA-006`)

- Fecha inicial: 2026-12-14. Cobertura pública ampliada el 2026-12-20.
- Objetivo: WCAG 2.2 AA en tema claro/oscuro, ES/EN, escritorio y móvil.

## Cobertura automatizada

La suite `e2e/a11y.spec.ts` se ejecuta dentro de `pnpm test:e2e:stack` y en el
workflow `E2E` contra la pila real (frontend + API + MySQL):

- `@axe-core/playwright` con etiquetas `wcag2a`, `wcag2aa`, `wcag21a`,
  `wcag21aa` y `wcag22aa` sobre:
  - Públicas: `/`, `/auth/login`, `/auth/registro` y `/auth/recuperar-contrasena`
    en ES/tema claro y EN/tema oscuro; `/terminos` en ES/tema claro.
  - Autenticadas: `/dashboard`, `/tareas`, detalle de tarea, `/calendario`,
    `/etiquetas` y `/perfil` en ES/tema claro; `/dashboard` en EN/tema oscuro y
    a 320 CSS px.
- Reflow a 320 CSS px sin desbordamiento horizontal en `/`, `/auth/login`,
  `/auth/registro`, `/auth/recuperar-contrasena`, `/dashboard`, `/tareas`,
  `/calendario` y `/perfil`.
- Agenda de portada a 320 px: vista de solo lectura, inicio en pausa con
  movimiento reducido, reproducción con Enter y pausa con la barra espaciadora.
- Menú móvil: apertura, avance con Tab, cierre con Escape, devolución del foco
  al botón y navegación al registro.
- Enlace «Saltar al contenido principal» como primer foco con teclado, foco
  visible y transferencia de foco a `<main id="contenido-principal">`.
- Errores de acceso y recuperación asociados con `aria-describedby` y
  `aria-invalid`. En recuperación se verifica el foco del campo inválido,
  el envío con Enter, la confirmación con axe a 320 px y el regreso al acceso.
- `prefers-reduced-motion: reduce` reduce animaciones/transiciones a ≤ 1 ms.
- Cambio de idioma actualiza `html[lang]` y los nombres accesibles de controles
  (tema, mostrar/ocultar contraseña, volver arriba).

Ampliación del 2026-12-21 (`e2e/a11y-zoom-dialog.spec.ts`):

- Zoom del navegador al 200 % emulado con 640 CSS px de ancho (WCAG 1.4.4 y
  1.4.10): sin desbordamiento horizontal en `/dashboard`, `/tareas`,
  `/calendario`, `/etiquetas` y `/perfil` (ES), axe sin violaciones y, en EN,
  sin desbordamiento. Por debajo de 1024 px las preferencias (idioma y tema)
  están en el diálogo «Más opciones».
- Diálogo de edición de tarea con teclado: el foco entra al abrirlo con Enter,
  no llega nunca al contenido de fondo con 40 Tab y 40 Shift+Tab, axe sin
  violaciones, y Escape lo cierra devolviendo el foco al botón «Editar».
  Al ser un `<dialog>` modal nativo, el foco pasa un instante a la interfaz
  del navegador tras el último control y vuelve a entrar; es el comportamiento
  esperado.

Estas pruebas emulan el zoom con el tamaño de la ventana: no sustituyen el zoom
real del navegador ni el zoom solo de texto.

## Hallazgos corregidos

- Contraste insuficiente en la landing (textos `orange-600` sobre blanco y
  fondo `orange-500` con texto blanco); se usaron tokens semánticos
  `--accent-strong`/`--accent`.
- Las variantes `dark:` de Tailwind no seguían `data-theme`; se declaró
  `@custom-variant dark` para respetar el tema guardado y evitar mezclas de
  contraste en tema oscuro.
- Botones de día del calendario con nombre accesible sin el texto visible del
  número de día (`WCAG 2.5.3`).
- Las pestañas de la portada conservan la abreviatura y la fecha visibles
  en el nombre accesible. El nombre completo del día figura en la descripción.
- Cabeceras públicas y privadas sin reflow a 320 px; ahora envuelven navegación
  y controles, manteniendo objetivos táctiles de 44 px en controles principales.
- Ausencia de enlace de salto al contenido principal y de asociación explícita
  de errores en formularios de autenticación y tareas.
- Etiquetas accesibles de tema/scroll sin traducir en inglés.

## Verificación manual

La auditoría automática no acredita conformidad por sí sola. El 2026-12-21 el
propietario hizo la verificación manual en Windows sobre la demo local
(gtm-api v2.0.0, gtm-frontend v1.0.0), siguiendo la lista de gtm-frontend#88:

| Comprobación | Resultado |
|---|---|
| NVDA + navegador: login, creación y edición de tarea, calendario y materias | Sin incidencias |
| Zoom del navegador al 200 % en escritorio | Sin incidencias |
| Móvil real: objetivos táctiles, teclado en pantalla y orientación | Sin incidencias |

No se abrieron issues de accesibilidad. Esta verificación es un recorrido
informal, no una auditoría de conformidad WCAG 2.2 AA certificada.

Límites que permanecen:

- No se registraron versiones concretas de NVDA, del navegador ni del modelo de
  móvil.
- El zoom solo de texto y los lectores de pantalla móviles (TalkBack,
  VoiceOver) no constan como probados por separado.
- Los cambios de interfaz futuros requieren repetir el recorrido; la suite
  automática (`e2e/a11y*.spec.ts`) sigue en CI.
