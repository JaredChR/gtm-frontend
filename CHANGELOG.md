# Changelog

All notable changes to this project will be documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Security
- Se actualiza minimatch a 11.0.33 en las herramientas de ESLint (GHSA-p9q2-3w37-w9wr, GHSA-69rp-mmxg-f33g). Solo dependencias de desarrollo; no forman parte de la imagen.
- Se descartan respuestas tardías de la sesión y del perfil cuando la cuenta cambia en otra pestaña. Se actualiza AJV de ESLint a 6.15.1.
- Al cerrar la sesión, cambiar la contraseña o perder la sesión se borran los datos en memoria, también en las demás pestañas. Si el servidor no confirma el cierre, se avisa en lugar de aparentarlo.
- El retorno de Google y GitHub ya no muestra texto recibido en la URL.
- Perfil: se puede desconectar Google o GitHub.

### Added
- Perfil: sección «Cuentas conectadas» para vincular Google o GitHub a la cuenta actual.
- Paleta propia de materias con tono, saturación, brillo, HEX y cuentagotas del navegador.
- Selector de fecha y hora con reloj de 12 o 24 h; los recordatorios no admiten momentos pasados y una tarea vencida avisa antes de crearse.
- Mensajes para los topes de tareas diarias, materias, archivos, espacio, pasos y recordatorios de `gtm-api`.
- Página 404 propia, con accesos según haya o no sesión.
- Avisos de recordatorio en cualquier pantalla, con sonido (se puede silenciar) y notificación del sistema opcional.
- Elección de 12 o 24 h junto al reloj; los selectores de hora la usan directamente.
- Reloj con la fecha local en «Hoy», correo de contacto en la portada y recuperación de contraseña en el pie.
- Sección de donaciones, términos renovados, banderas de idioma y nueva ficha de perfil.

### Fixed
- Abrir una página privada tras 15 minutos sin usar la aplicación renueva la sesión; antes obligaba a entrar otra vez.
- Una recarga fallida en segundo plano ya no sustituye los datos visibles por un error.
- Un paso que no se pudo guardar vuelve al campo en lugar de perderse.
- Las contraseñas de más de 72 bytes y las descripciones de más de 10 000 caracteres se avisan antes de enviarlas.
- La captura rápida avisa si la hora no existe ese día por el cambio de horario.
- Guardar una tarea sin tocar su vencimiento ya no lo mueve una hora cuando cae en la hora que se repite al terminar el horario de verano.
- El selector avisa si la hora elegida no existe ese día por el cambio de horario; antes la cambiaba sin decirlo.
- Guardar algo tras un rato sin usar la aplicación renueva la sesión en lugar de fallar.
- Dos pestañas abiertas ya no cierran la sesión al renovarla a la vez.
- «Hoy» y los datos del perfil admiten varios envíos seguidos; antes el segundo ignoraba lo escrito hasta recargar.
- En 12 h, «AM» y «PM» ya no se parten en dos líneas y se escriben igual en toda la aplicación.
- Completar, reabrir, cambiar materias y pasar a hoy avisan si la tarea cambió en otra sesión, en lugar de sobrescribirla. «Deshacer» usa la versión recién guardada.
- Vincular Google o GitHub con la sesión caducada la renueva en lugar de fallar.
- Una acción denegada por permisos ya no se envía dos veces.
- Todas las horas respetan el formato de 12 o 24 h elegido; antes solo lo hacía el selector.
- «Funciones» y los demás accesos de la portada vuelven a la sección aunque la URL ya tenga su ancla.

### Changed
- El reloj, la agenda, el calendario y las horas de entrega siguen la zona horaria del perfil, no la del dispositivo. Las cuentas nuevas empiezan con la del dispositivo.
- Los tipos de transporte se generan desde un snapshot revisado del OpenAPI de `gtm-api` (`openapi/gtm-api-v2.json`, ADR-0005) en lugar de escribirse a mano. El CI comprueba los tipos y la pila E2E compara el snapshot con la API real.
- Al crear una tarea sin fecha se omite `fechaVencimiento` en lugar de enviar `null`, como define el contrato.

## [1.0.0] - 2026-12-21

Primera versión pública. Requiere `gtm-api` 2.0.0 (API v2).

### Added
- Gestión de tareas contra la API v2: creación, edición, filtros combinados, subtareas, etiquetas y adjuntos privados.
- Resumen del día, calendario mensual, semanal y agenda, y recordatorios internos.
- Perfil, cambio de contraseña, sesiones activas, recuperación y eliminación de cuenta.
- OAuth opcional con `state` y PKCE gestionados por el servidor.
- Identidad «Agenda de estudio» con tema oscuro, ES/EN y revisión automatizada WCAG 2.2 AA.
- Imagen Docker standalone, healthcheck, cabeceras de seguridad, CSP, HSTS y metadatos SEO.
- Pruebas E2E con Playwright, CodeQL, escaneo Trivy y SBOM en CI.
- El formulario de edición envía la versión de la tarea; ante `409 CONCURRENT_MODIFICATION` conserva lo escrito y avisa en ES/EN.
- Planes `EXPLAIN` de las consultas reales en la línea base de rendimiento.
- README principal en inglés con versión en español, `ROADMAP.md` y `THIRD_PARTY_NOTICES.md`.

### Changed
- La sesión usa cookies `HttpOnly` y CSRF; ya no se guardan tokens en el navegador.
- Las fechas se envían en UTC y se muestran en hora local.
- Next.js 16.5, React 19.3 y Vitest 5.
- Titular del copyright de la licencia MIT: JaredChR.

### Removed
- Recursos de la plantilla de Next.js y banderas sin uso ni origen documentado en `public/`, y un contenedor del panel que no se usaba.

### Fixed
- Las variables públicas de entorno se incluyen correctamente en el bundle del cliente.
- El script de evidencias usa los textos actuales de la interfaz; capturas y vídeo regenerados.

### Security
- Actualizadas las dependencias con alertas; acciones e imágenes base fijadas por SHA y digest.

[Unreleased]: https://github.com/JaredChR/gtm-frontend/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/JaredChR/gtm-frontend/releases/tag/v1.0.0
