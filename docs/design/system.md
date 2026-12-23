# Sistema de diseño «Agenda de estudio»

Estado: en adopción progresiva (rediseño GTM-VIS). Lo usan la portada, el layout
público, el acceso, el registro, la solicitud de recuperación y las vistas
de la agenda descritas en la sección 6. La decisión está en
[ADR-0004](../adr/0004-sistema-visual-y-shell.md).

## 1. Principios

- **Agenda antes que panel:** la información se ordena en el tiempo (hora,
  día, semana), no en tarjetas de métricas.
- **Una sola pieza protagonista por vista:** la agenda del día en «Hoy» y la
  vista previa de la semana en la portada.
- **Identidad:** dos páginas abiertas con una marca de verificación en el
  espacio entre ellas. El naranja señala la acción principal y el día elegido.
  La cinta se conserva en la navegación privada y la ficha del día.
- **Ilustración:** los dibujos de margen de portada continúan en la agenda.
  `AgendaSketch` identifica cada sección junto al título; en «Hoy» destaca
  la fecha con el canto azul de la hoja. Los dibujos son decorativos
  (`aria-hidden`) y usan los colores del tema. La ficha de
  perfil reserva la ilustración al margen sin texto.
- **Anotaciones:** las pestañas agrupan tareas por fecha, el tachado a lápiz
  marca las completadas y un círculo señala hoy en el mes y la semana. La
  selección del calendario mantiene su contorno rectangular independiente.
  En el índice de materias, el color se muestra en una cinta junto al nombre.
- **Nada depende solo del color:** prioridad alta con texto, materia con punto
  y nombre, navegación activa con `aria-current` y peso tipográfico.

### Controles de selección

`Select` y `Checkbox` en `src/shared/ui/input.tsx` conservan el control HTML
nativo, sus etiquetas y la navegación por teclado. En escritorio compatible
con `base-select` se personaliza la lista de opciones, con una marca junto a
la selección. En dispositivos táctiles y con colores forzados se usa el menú
del sistema. Las casillas dibujan un trazo de lápiz: verde para completar,
naranja para seleccionar y rojo para confirmar una eliminación.

## 2. Tokens

Definidos en `src/app/globals.css` como variables CSS por tema y expuestos a
Tailwind 4 mediante `@theme inline` (`bg-surface`, `text-muted`,
`border-border-strong`, `bg-accent`, `text-on-accent`…). Los componentes nuevos
usan las utilidades de tema, no `bg-[var(--…)]`.

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `background` | `#F8F9F7` | `#131A1D` | Fondo de página |
| `surface` | `#FFFFFF` | `#1C262A` | Barras, paneles, diálogos |
| `foreground` | `#19272A` | `#EEF3F3` | Texto principal |
| `muted` | `#51606A` | `#ACB9BD` | Texto secundario |
| `subtle` (`--text-muted`) | `#5F6F78` | `#9EADB2` | Metadatos, encabezados de grupo |
| `accent` | `#B13F16` | `#FFA575` | Acción primaria, marcapáginas, hoy |
| `accent-strong` | `#8E3010` | `#FFB98F` | Texto de acento, enlaces de acción |
| `on-accent` | `#FFFFFF` | `#131A1D` | Texto sobre `accent` |
| `secondary` | `#24547A` | `#87C9FF` | Información, recordatorios |
| `border` | `#D8DFDF` | `#39484D` | Separadores decorativos |
| `border-strong` | `#7A8A90` | `#6C7D83` | Límite de controles de formulario |
| `success` / `warning` / `danger` | `#11684B` / `#884807` / `#AD263A` | `#68D7A3` / `#FFD083` / `#FF949F` | Estados |

`--on-accent` corrige el botón primario en tema oscuro: el blanco sobre
`#FFA575` daba 1.67:1; el texto oscuro da 9.13:1.

La barra de desplazamiento es global (`html` en `globals.css`) y discreta: un
carril transparente de 12 px con un pulgar redondeado de grafito de 6 px, sin
degradado ni sombra. Al pasar el cursor se ensancha a 8 px y oscurece; solo al
arrastrar toma el `accent`. Usa los tokens `--scrollbar-thumb`,
`--scrollbar-thumb-hover` y `--scrollbar-track`, que cambian con `data-theme`.
`scrollbar-color` y `scrollbar-width: thin` cubren Firefox; bajo
`@supports selector(::-webkit-scrollbar)` se aplican los pseudo-elementos
`-webkit-` para el margen y el hover (Chromium y Safari). `scrollbar-gutter:
stable` reserva el carril para que el contenido no salte al aparecer la barra.

### Contrastes verificados (WCAG 2.2)

| Combinación | Claro | Oscuro | Requisito |
|---|---|---|---|
| `muted` sobre `surface` | 6.50:1 | 7.67:1 | 4.5:1 |
| `subtle` sobre `background` | 4.93:1 | 7.60:1 | 4.5:1 |
| `on-accent` sobre `accent` | 5.85:1 | 9.13:1 | 4.5:1 |
| `accent-strong` sobre `background` | 7.71:1 | 10.55:1 | 4.5:1 |
| `accent-strong` sobre `accent-soft` | 7.11:1 | 6.96:1 | 4.5:1 |
| Insignias de estado (texto/fondo suave) | 5.11–6.83:1 | 5.90–8.03:1 | 4.5:1 |
| `danger` y `muted` en el bloque «Vencidas» | 6.08 / 5.86:1 | 7.63:1 | 4.5:1 |
| `border-strong` sobre `surface` | 3.58:1 | 3.60:1 | 3:1 (1.4.11) |
| Pulgar de la barra (`scrollbar-thumb`) sobre el fondo | 3.15:1 | 3.37:1 | 3:1 (1.4.11) |
| Pulgar al pasar el cursor (`scrollbar-thumb-hover`) sobre el fondo | 4.15:1 | 5.30:1 | 3:1 (1.4.11) |
| `border` sobre `background` | 1.28:1 | 1.85:1 | Solo decorativo |

Las cifras se calcularon con la fórmula de luminancia relativa de WCAG; los
fondos translúcidos del tema oscuro se componen sobre `surface`. Los
controles de formulario usan `border-strong`; `border` queda para separadores
que no transmiten información.

## 3. Tipografía y ritmo

- Geist Sans; cifras tabulares (`tabular-nums`) en horas, fechas y contadores.
- Escala: `text-xs` metadatos · `text-sm` cuerpo de interfaz · `text-lg`
  encabezados de sección · `text-2xl/3xl` título de vista. El titular de la
  portada usa `clamp()` con un máximo de 5,75 rem y dos líneas por idioma.
- Radios: `rounded-lg` controles, `rounded-xl` paneles, `rounded-2xl` diálogos.

## 4. Movimiento

Animaciones CSS sin dependencias: `animate-check-pop` (tarea completada),
`animate-sheet-up` (diálogos y avisos) y `animate-fade-in` duran 160–200 ms.
La agenda de ejemplo usa `animate-rise-in` (260 ms) para las tareas,
`animate-draw` (420 ms) para los trazos a lápiz (círculo de la fecha y marcas
de verificación), la clase `.pencil-strike` para el tachado y
`animate-sparkle` (520 ms) para los destellos de la semana completa. Con
`prefers-reduced-motion: reduce` se suprimen las animaciones, sus retardos y
las transiciones. En el perfil, `animate-settle` (420 ms) escalona las
secciones, y `animate-ink` y `animate-stamp` trazan la ficha: escritura,
escudo y verificación. El dibujo se repite solo al guardar los datos.

## 5. Componentes compartidos (`src/shared`)

| Componente | Archivo | Notas |
|---|---|---|
| `Button`, `buttonClasses` | `ui/button.tsx` | Variantes `primary/outline/ghost/danger`; tamaños `sm/md/lg/icon` (md = 44 px). `type="button"` por defecto. |
| `Input`, `Select`, `Textarea`, `fieldClasses` | `ui/input.tsx` | Borde 3:1, foco con anillo de acento, `aria-invalid` en rojo. |
| `Badge` | `ui/badge.tsx` | `neutral/success/warning/danger/info/accent`. |
| `Dialog` | `ui/dialog.tsx` | `<dialog>` nativo: foco atrapado, Escape, fondo inerte, hoja inferior en móvil. Enfoca `[data-autofocus]` al abrir. |
| `ConfirmDialog` | `ui/confirm-dialog.tsx` | `alertdialog`; el foco inicial va a «Cancelar». |
| `Skeleton`, `EmptyState`, `Progress` | `ui/feedback.tsx` | Carga sin saltos, estado vacío orientado a acción, `progressbar` con nombre. |
| `Logo`, `LogoMark` | `brand/logo.tsx` | Símbolo adaptado al tema; favicon en `src/app/icon.svg`. |
| `LanguageSwitcher`, `ThemeToggle` | `components/` | Control segmentado con `aria-pressed`; nombres «Español ES» / «English EN». Banderas oficiales en SVG (`brand/flags`, de `flag-icons`) a 32 × 24 px, con el código al lado (oculto en la cabecera pública móvil). |

Acceso, registro, recuperación, restablecimiento y callback OAuth comparten
`AccountLayout` (ilustración de margen, titular y formulario sin tarjeta) y
`PublicPageLayout` a ancho completo. Los envíos muestran un botón desactivado
con `aria-busy` y un spinner con `motion-safe:animate-spin`; el callback OAuth
anuncia su estado en una región `role="status"` y, si falla, ofrece reintentar
o volver al acceso. `SessionGuard` muestra la marca y un esqueleto mientras
comprueba la sesión, y un aviso con reintento si no hay conexión.

## 6. Estructura de la zona privada

`src/features/app-shell`:

- **Escritorio (≥ 1024 px):** barra lateral fija con Hoy, Mis tareas,
  Calendario, Etiquetas, materias (enlaces a `/tareas?etiqueta=ID`), perfil,
  estado del sistema (solo ADMIN), idioma, tema y cierre de sesión. Barra
  superior con búsqueda global (`/tareas?q=`, funciona también sin JS) y botón
  «Nueva tarea».
- **Móvil:** barra inferior con Hoy, Tareas, crear (botón central), Agenda y
  «Más» (hoja con el resto de opciones).
- **Creación rápida:** `NewTaskProvider` abre el diálogo con
  `TaskQuickForm` (título, descripción, fecha, hora, prioridad, materia) y anuncia el
  resultado en una región `role="status"` con enlace a la tarea.
- **Cuenta:** la ficha enlaza al perfil desde la barra lateral y la hoja «Más».
  `Monogram` muestra las iniciales. El contador de pendientes complementa el
  enlace «Mis tareas» con `aria-describedby`.
- **Mis tareas:** búsqueda local en lugar de la global, `SegmentedControl`
  para pendientes, completadas, canceladas o todas, filtros de materia y
  prioridad, y grupos por día local. «Cargar más tareas» incorpora la
  siguiente página y vuelve a ordenar las tareas cargadas por entrega. El
  servidor ya ordena por entrega (ascendente en pendientes y todas;
  descendente en completadas y canceladas) para que la paginación no salte
  fechas; v2 deja las tareas sin fecha al final y desempata por id. La
  búsqueda espera 300 ms tras la última tecla, el listado anterior se
  mantiene atenuado mientras carga otro filtro y completar una tarea o una
  subtarea se refleja al instante y se revierte si la API falla.
- **Mensajes:** `apiErrorMessage(error, t, clave)` traduce los errores
  conocidos y muestra el texto genérico del catálogo para el resto; nunca
  el mensaje interno. Busca primero `codigo` si la respuesta lo incluye,
  después el texto del mensaje (como en el login v2 actual) y
  por último el estado HTTP (403, 404, 409, 429). Dentro de una región `aria-live` persistente,
  `InlineAlert` se usa con `announce={false}` para no anunciarse dos veces.
  El detalle reúne notas, subtareas, archivos, materias y avisos. La edición
  usa `Dialog` y la eliminación de tareas y archivos usa `ConfirmDialog`.
- **Calendario:** mes con navegación por flechas y agenda del día, o semana
  con entregas por día. El doble clic en un día abre una tarea nueva con
  esa fecha. En móvil o con poca altura, los puntos remiten al detalle del día.
- **Materias y perfil:** creación y edición de materias en diálogo. El color
  propio se elige en un área HSV, con deslizadores, campos enteros de tono
  (0–360°), saturación y brillo (0–100 %), código HEX o el
  cuentagotas del navegador (`EyeDropper`, solo Chromium de escritorio; en
  el resto no se muestra). El perfil abre con la ficha, la hora de la zona
  guardada y un índice; separa datos, contraseña, sesiones y eliminación de la cuenta.
- **Componentes:** `PageHeader` da título y contexto a cada vista;
  `InlineAlert` anuncia errores con `alert` y avisos con `status`.

## 7. Idiomas

Catálogos en `src/i18n/`: `legacy.ts` (heredado, se reduce al migrar
pantallas) y módulos por dominio (`shell`, `tasks`, `today`, `landing`,
`calendar-view`, `labels-view`, `profile-view`).
`catalogs.test.ts` exige las mismas claves en ES y EN, ninguna clave repetida
entre módulos y ningún texto vacío. `tf(key, values)` sustituye `{marcadores}`.

## 8. Portada y acceso

- «Ver la agenda» lleva a una vista previa de solo lectura. «Mi semana»
  recorre de lunes a viernes tres tareas de ejemplo por día y muestra el
  progreso semanal en un anillo. Tiene un tono de cuaderno: un marcapáginas
  cosido cuelga del borde, la fecha activa se rodea a lápiz, las tareas se
  marcan y tachan a mano y los días terminados reciben una marca. Al llegar a
  15/15 aparecen destellos y «¡Semana lista!» antes de volver al lunes. En
  móvil el anillo queda debajo de las tareas. Los datos y tiempos se definen
  en `lib/agenda-script.ts`.
- La reproducción avanza cuando se ve al menos el 25 % del panel. El único
  control, Pausar/Reproducir (WCAG 2.2.2), conserva la pausa al salir y volver
  a la sección. Con movimiento reducido la vista comienza en pausa. Los cambios
  de día y el progreso no mueven el foco ni generan anuncios en vivo.
- «¿Qué tienes pendiente?» usa pestañas verticales (flechas arriba/abajo,
  Inicio, Fin). Cada pestaña muestra su descripción y una miniatura con datos de
  ejemplo (`feature-vignettes.tsx`, `aria-hidden` porque el texto ya transmite
  la información). El marco tiene altura fija para que el cambio de pestaña no
  desplace el contenido. `lib/roving-tabs.ts` calcula la siguiente pestaña
  al navegar con el teclado.
- La navegación pública se pliega por debajo de 1024 px. Escape cierra el
  menú y devuelve el foco al botón. El pie agrupa producto, cuenta y proyecto.
- `AccountLayout` reúne la presentación de acceso, registro y solicitud de
  recuperación. `AccountEntry` añade los proveedores OAuth configurados y los
  enlaces para cambiar entre acceso y registro. En móvil el
  dibujo se reduce junto al título. La cabecera mantiene el inicio, el idioma
  y el tema; el pie conserva los términos y el contacto.
- En recuperación, el foco pasa a «Revisa tu correo» tras el envío. La
  confirmación es idéntica exista o no la cuenta. «Usar otro correo» devuelve
  el foco al campo y selecciona la dirección para corregirla.
- El registro asocia el requisito de longitud con la contraseña y lo marca como
  cumplido mientras se escribe. Con la confirmación rellena, indica si coincide.
  El color nunca es la única señal: icono y texto cambian. Turnstile
  sigue el idioma y tema seleccionados y se reinicia tras un envío fallido
  porque los tokens son de un solo uso. En local puede verse el aviso de
  Cloudflare para las claves de prueba.

### Medición local del 20 de diciembre de 2026

Build de Next.js, Chromium a 390 × 844, CPU ralentizada 4×, 100 ms de
latencia y 4 Mbps de bajada. Una carga por ruta con caché fría. LCP y CLS
proceden de `PerformanceObserver`. Para estimar el peso de JS, se sumaron
los tamaños tras comprimir cada archivo local con `gzipSync` de Node 24,
una vez por cada `script[src]` distinto del HTML generado en `.next/server/app`.
Se incluyen los scripts de compatibilidad aunque Chromium pueda omitirlos.

| Vista | LCP (ms) | CLS | JS referenciado (KiB gzip) |
|---|---:|---:|---:|
| Portada | 1372 | 0 | 260 |
| Acceso | 588 | 0 | 269 |
| Registro | 696 | 0,0011 | 271 |

Los 12 archivos compartidos suman 250 KiB gzip y superan por sí solos el
presupuesto propuesto de 150 KB por ruta. Se excluye el script externo de
Turnstile. Estas muestras no permiten evaluar el p75 móvil (LCP ≤ 2000 ms,
INP ≤ 200 ms y CLS ≤ 0,1). Quedan pendientes los datos de campo y Lighthouse
(objetivos: rendimiento ≥ 90 y accesibilidad ≥ 95).

Seguimiento del mismo día: `src/lib/env.ts` deja de usar Zod y valida las
cinco variables públicas en TypeScript. La medición del HTML generado, con el
método anterior, da 221 KiB gzip compartidos (antes 250) y 234 en la portada
(antes 260), ya con la captura rápida y el recorrido de funciones incluidos.
Acceso y registro siguen en 269 y 271 KiB porque sus formularios usan Zod.
Con las mismas condiciones de red y CPU, la portada midió un LCP de 1368 ms,
el acceso 588 ms y el registro 600 ms, con CLS 0 en las tres. En esta medición
Chromium descargó 254, 260 y 257 KiB gzip. La cifra incluye fragmentos cargados
después de la hidratación, por lo que no es comparable con la del HTML. El
presupuesto de 150 KB sigue sin cumplirse: la mayor parte corresponde a
React, Next.js y TanStack Query.
