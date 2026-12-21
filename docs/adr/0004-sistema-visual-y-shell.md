# ADR-0004 - Sistema visual «Agenda de estudio» y estructura de navegación

- Estado: Aceptado
- Fecha: 2026-12-19

## Contexto

La revisión visual (GTM-VIS-001) detectó una interfaz genérica: barra de
navegación horizontal con degradados y sombras de brillo, tarjetas para todo,
rótulos en mayúsculas, landing con un plan de pago y funciones de IA ficticias,
botón primario con 1.67:1 de contraste en tema oscuro y controles de
formulario con bordes de 1.28:1. El panel mezclaba estadísticas, listado
completo, calendario y recordatorios sin jerarquía, y no había forma visible
de cerrar sesión. El plan maestro fija la identidad «Agenda de estudio», Geist
Sans, la paleta aprobada y WCAG 2.2 AA, y descarta dependencias innecesarias.

## Decisión

1. **Tokens semánticos** en `globals.css` expuestos con `@theme inline`; se
   añaden `--on-accent`, `--border-strong` y `--rule`. Los componentes nuevos
   usan utilidades de tema. Una regla de compatibilidad fuerza texto oscuro en
   `bg-[var(--accent)]` en tema oscuro mientras se migran las pantallas.
2. **Primitivas sin dependencias nuevas:** diálogos sobre `<dialog>` nativo
   (foco atrapado, Escape y fondo inerte del navegador), movimiento con CSS y
   `prefers-reduced-motion`. No se incorporan Radix, Headless UI ni
   framer-motion.
3. **Firma visual:** el símbolo de agenda abierta integra una marca de tarea
   completada. Los dibujos de margen y el subrayado manual identifican la
   portada y los formularios de entrada. La navegación privada y la ficha del
   día conservan el marcapáginas.
4. **Shell privado** en `src/features/app-shell`: barra lateral en escritorio,
   barra inferior con botón de creación en móvil, búsqueda global por URL
   (`/tareas?q=`), materias como accesos (`/tareas?etiqueta=`), diálogo único de
   creación rápida y cierre de sesión visible. El shell vive en `features`
   porque consulta etiquetas y crea tareas.
5. **«Hoy» como vista principal** de `/dashboard`: una consulta de rango
   alimenta agenda, próximos 7 días y mini calendario (misma clave de caché que
   el calendario); vencidas mediante `listPage` con `hasta` = fin de ayer.
   Completar una tarea es optimista y se revierte si la API falla.
6. **Invalidación centralizada** (`invalidateTaskViews`): toda mutación de
   tareas invalida `tareas`, `tarea`, `calendario`, `hoy` y `recordatorios`.
7. **Catálogos de idioma por dominio** en `src/i18n` con prueba de paridad.
8. **Landing honesta:** se retiran el plan de pago y las funciones de IA
   inexistentes; se presentan funciones reales, licencia MIT y repositorios.

## Consecuencias

- Las pantallas aún no migradas conviven con estilos heredados; el sistema se
  extiende por pantalla tras la revisión visual (tareas, detalle, calendario,
  etiquetas, perfil, restablecimiento de contraseña y callback OAuth).
- `src/shared/layout/app-shell.tsx` y `src/shared/components/app-nav.tsx`
  quedan sin uso; su eliminación requiere aprobación del propietario.
- La navegación y los encabezados cambian de texto («Hoy», «Mis tareas»,
  «Perfil y seguridad»); las pruebas E2E se actualizaron en consecuencia.
- El listado global de recordatorios (marcar leído, eliminar) se conserva
  dentro del panel de recordatorios de «Hoy».
- Los tokens y contrastes se documentan en `docs/design/system.md`.
