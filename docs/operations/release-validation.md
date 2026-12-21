# Validación de release frontend (`GTM-QA-008`)

- Fecha: 2026-12-21 (cifras medidas sobre `main` tras gtm-frontend#81 y gtm-api#72)
- Estado: **publicada** como gtm-frontend v1.0.0 (con gtm-api v2.0.0) el
  2026-12-21. Verificación manual de accesibilidad hecha ese mismo día sin
  incidencias. Sin despliegue público ni imagen publicada en un registro.

## Evidencia automatizada

| Comprobación | Resultado de referencia |
|---|---|
| `pnpm lint` | 0 errores, 0 warnings |
| `pnpm exec tsc --noEmit` | OK |
| `pnpm test` | 51 archivos / 255 pruebas OK |
| `pnpm build` | Build standalone Next.js OK |
| `pnpm test:e2e:stack` | 18/18 pruebas E2E, seguridad y axe WCAG 2.2 AA OK |
| `pnpm capture:evidence` | 9 capturas y `demo.webm` regenerados en `docs/presentation/` con la interfaz actual |
| `pnpm test:perf:stack` | Baseline reproducible API/SQL/Web Vitals; ver `docs/testing/performance-baseline.md` |
| `hadolint` sobre Dockerfile | OK con imagen fijada por digest |
| Workflows CI/E2E | Lint, tipos, unitarias, build, hadolint, Playwright y accesibilidad en GitHub Actions |
| Controles CI (`GTM-DEVOPS-003`, PR #50) | workflows `CodeQL` y `Security` | `Analyze (javascript-typescript)` pass; `trivy-fs-sbom` pass (SBOM `sbom-web-fs`); `trivy-image-sbom` pass (SBOM `sbom-web-image`, 0 HIGH/CRITICAL corregibles); `dependency-review` ejecuta la acción real con Dependency Graph activo (HTTP 200) en PRs; Dependabot security updates activo (0 alertas abiertas al 2026-12-19) |

## Estado de los pendientes de la primera release

1. Verificación manual `GTM-QA-006`: hecha el 2026-12-21 por el propietario con
   NVDA, zoom al 200 % y móvil real, sin incidencias (#88). Detalle y límites
   en `docs/testing/accessibility-audit.md`.
2. `GTM-SEC-001` (backend) se cerró el 2026-12-20. La protección de `main` está activa mediante
   el ruleset `protect-main` (id `29966852`, activado el 2026-12-18: PR
   obligatorio, solo squash, hilos resueltos, borrado y force-push bloqueados,
   checks `lint-typecheck-test-build`, `e2e-playwright`,
   `Analyze (javascript-typescript)`, `trivy-fs-sbom`, `trivy-image-sbom` y
   `dependency-review`, bypass del rol Admin). Dependency Graph y Dependency
   Review están activos (HTTP 200; acción real verificada en PR) y Dependabot
   security updates está habilitado. Al 2026-12-19 no hay alertas abiertas de
   Dependabot, Code Scanning ni Secret Scanning.
   CodeQL, Trivy FS/imagen con bloqueo HIGH/CRITICAL corregibles y SBOM
   CycloneDX ya están integrados y verificados en PR; los SBOM son artefactos
   temporales (30 días), no assets publicados.
3. Validar despliegue real con HTTPS, `COOKIE_SECURE=true`, Turnstile real y
   variables públicas del entorno; la demo local no sustituye esa comprobación.
   La configuración de referencia está preparada en
   `docs/operations/production-deployment.md` (`GTM-INFRA-008`), pendiente de
   proveedor y autorización (`GTM-INFRA-009`, gtm-api#80). Sigue abierto y no
   bloquea la release.
4. La release v1.0.0 publica el SBOM de la imagen y `SHA256SUMS`; no se publica
   imagen en un registro externo.

## Repetición antes de etiquetar

```powershell
pnpm install --frozen-lockfile
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm build
pnpm test:e2e:stack
```

Requiere el repositorio hermano `../gtm-api` actualizado en `main`, Docker y
Chromium de Playwright. Si cambió la interfaz, repetir el recorrido manual de
accesibilidad y registrarlo en `docs/testing/accessibility-audit.md`.
