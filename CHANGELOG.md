# Changelog

All notable changes to this project will be documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Gestión de tareas contra la API v2: creación, edición, filtros combinados, subtareas, etiquetas y adjuntos privados.
- Resumen del día, calendario mensual, semanal y agenda, y recordatorios internos.
- Perfil, cambio de contraseña, sesiones activas, recuperación y eliminación de cuenta.
- OAuth opcional con `state` y PKCE gestionados por el servidor.
- Identidad «Agenda de estudio» con tema oscuro, ES/EN y revisión automatizada WCAG 2.2 AA.
- Imagen Docker standalone, healthcheck, cabeceras de seguridad, CSP, HSTS y metadatos SEO.
- Pruebas E2E con Playwright, CodeQL, escaneo Trivy y SBOM en CI.

### Changed
- La sesión usa cookies `HttpOnly` y CSRF; ya no se guardan tokens en el navegador.
- Las fechas se envían en UTC y se muestran en hora local.
- Next.js 16.5, React 19.3 y Vitest 5.

### Fixed
- Las variables públicas de entorno se incluyen correctamente en el bundle del cliente.

### Security
- Actualizadas las dependencias con alertas; acciones e imágenes base fijadas por SHA y digest.
