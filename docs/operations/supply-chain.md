# Cadena de suministro y reproducibilidad (`GTM-DEP-007` / `GTM-DEVOPS-003`)

- Fecha: 2026-12-18
- Decisión: fijar acciones de GitHub por SHA completo y bases de contenedor por
  digest; Dependabot cubre `npm`, `docker` y `github-actions`; incorporar
  controles automáticos de seguridad en CI (`GTM-DEVOPS-003`).

## Acciones fijadas

| Acción | Referencia fijada | Versión legible |
|---|---|---|
| `actions/checkout` | `11d5960a326750d5838078e36cf38b85af677262` | v4 |
| `pnpm/action-setup` | `b906affcce14559ad1aafd4ab0e942779e9f58b1` | v4 |
| `actions/setup-node` | `49933ea5288caeca8642d1e84afbd3f7d6820020` | v4 |
| `actions/upload-artifact` | `ea165f8d65b6e75b540449e92b4886f43607fa02` | v4 |
| `github/codeql-action/init`, `analyze`, `upload-sarif` | `536ab0cf61cdc964bbc218ac93b5274e7c297b2c` | v4.39.7 |
| `actions/dependency-review-action` | `bbc44d14a204704ccc493733616cd1e93a0321ec` | v5.0.1 |
| `aquasecurity/trivy-action` | `ed142fd0673e97e23eac54620cfb913e5ce36c25` | v0.36.0 (Trivy v0.77.0 fijado en `security.yml`) |

## Imágenes fijadas

| Uso | Referencia | Digest |
|---|---|---|
| Builder y runtime Next.js | `node:24-alpine` | `sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4` |
| Lint Dockerfile | `hadolint/hadolint:v2.12.0` | `sha256:30a8fd2e785ab6176eed53f74769e04f125afb2f74a6c52aef7d463583b6d45e` |
| Dockerfile syntax | `docker/dockerfile:1` | `sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183` |

`ci.yml` valida el Dockerfile con `hadolint` fijado; `e2e.yml` construye la
imagen del frontend dentro de la pila Compose efímera.

### Endurecimiento del runtime (`GTM-DEVOPS-003`)

- La etapa runtime elimina `npm`, `npx`, `corepack` y `yarn` (el servidor
  standalone solo necesita `node server.js`). Esto elimina 22 alertas HIGH de
  `tar` 7.5.22 empaquetado en npm dentro de la imagen base y reduce la
  superficie de ataque del contenedor.
- La etapa runtime ejecuta `apk upgrade --no-cache` para aplicar parches de
  seguridad de Alpine (por ejemplo `CVE-2026-124747` en busybox
  1.38.0-r9 → 1.38.0-r13).
- Se conservan usuario no root `nextjs`, healthcheck `/api/health`, salida
  standalone y el digest fijado de `node:24-alpine`.
- Verificación local con Trivy v0.77.0 sobre la imagen reconstruida
  `gtm-frontend:devsec-test`: **0 vulnerabilidades HIGH/CRITICAL corregibles**.
  El escaneo FS local de `pnpm-lock.yaml` también da 0 HIGH/CRITICAL.

## Controles de seguridad en CI (`GTM-DEVOPS-003`)

| Workflow / job | Disparadores | Permisos del job | Qué hace |
|---|---|---|---|
| `codeql.yml` / `analyze` | push `main`, PR, cron semanal, manual | `actions: read`, `contents: read`, `packages: read`, `security-events: write` | CodeQL `javascript-typescript` (`build-mode: none`) y SARIF a Code Scanning |
| `security.yml` / `dependency-review` | solo PR | `contents: read`, `pull-requests: write` | Comprueba disponibilidad de Dependency Graph; si está activo ejecuta Dependency Review (`fail-on-severity: high`, resumen en fallo) |
| `security.yml` / `trivy-fs-sbom` | push `main`, PR, cron semanal, manual | `contents: read`, `security-events: write` | Escanea FS (vuln CRITICAL/HIGH corregibles), sube SARIF `trivy-fs` y genera SBOM CycloneDX `sbom-web-fs` (artefacto 30 días) |
| `security.yml` / `trivy-image-sbom` | push `main`, PR, cron semanal, manual | `contents: read`, `security-events: write` | Construye la imagen, escanea vuln CRITICAL/HIGH corregibles, sube SARIF `trivy-image` y genera SBOM CycloneDX `sbom-web-image` (artefacto 30 días) |

- El workflow declara `permissions: contents: read` por defecto; la escritura
  de eventos de seguridad solo se concede a los jobs de escaneo.
- Los escaneos Trivy usan `scanners: vuln`, `ignore-unfixed: true`,
  `limit-severities-for-sarif: true` y `exit-code: "1"`, por lo que bloquean
  el job si aparecen vulnerabilidades HIGH/CRITICAL con parche disponible.
- Evidencia de PR #50 (rama `security/gtm-devops-003-security-controls`):
  `Analyze (javascript-typescript)` pass, `trivy-fs-sbom` pass,
  `trivy-image-sbom` pass, `lint-typecheck-test-build` pass, `e2e-playwright`
  pass; artefactos `sbom-web-fs` (6 440 B) y `sbom-web-image` (4 805 B).
  Tras habilitar Dependency Graph y Dependabot security updates (2026-12-18),
  `/dependency-graph/sbom` responde HTTP 200 y `dependency-review` ejecuta la
  acción real en PRs; en la reejecución sobre el PR #56 la acción no detectó
  vulnerabilidades nuevas ≥ high.

## Procedimiento de actualización

1. Revisar notas de versión y compatibilidad con Node 24/pnpm 12/runners.
2. Resolver SHA/digest nuevo con `git ls-remote` o
   `docker buildx imagetools inspect`.
3. Actualizar workflow/Dockerfile conservando el comentario de versión.
4. Ejecutar `pnpm lint`, `tsc`, `test`, `build` y `pnpm test:e2e:stack`;
   verificar los checks `CodeQL` y `Security` en el PR.
5. Dependabot semanal propone cambios; las actualizaciones mayores requieren
   validación explícita.

## Protección de `main` (`GTM-DEVOPS-004`)

- Fecha de activación: 2026-12-18.
- Ruleset `protect-main` (id `29966852`), `target: branch`,
  `enforcement: active`, condición `~DEFAULT_BRANCH`.
- PR obligatorio con 0 aprobaciones requeridas (mantenedor único), solo
  `squash merge`, descarte de revisiones obsoletas e hilos de revisión
  resueltos.
- Bloquea borrado y `non_fast_forward` (force-push); no exige rama actualizada
  antes de mergear (`strict_required_status_checks_policy: false`).
- Checks obligatorios: `lint-typecheck-test-build`, `e2e-playwright`,
  `Analyze (javascript-typescript)`, `trivy-fs-sbom`, `trivy-image-sbom` y
  `dependency-review`.
- Bypass: `RepositoryRole` Admin (`actor_id: 5`) con `always` para no bloquear
  al mantenedor único; usar solo en emergencias y documentar.
- Verificación: `gh api repos/JaredChR/gtm-frontend/rules/branches/main`
  devuelve las reglas activas y el ruleset figura `active`.

## Bloqueos externos y limitaciones residuales

- **Dependency Graph y Dependency Review**: activos desde 2026-12-18 (endpoint
  `/dependency-graph/sbom` HTTP 200); `dependency-review` ejecuta la acción real
  en PRs. Dependabot security updates está activo.
- **Triage de alertas** (2026-12-19): 0 alertas abiertas de Dependabot, Code
  Scanning y Secret Scanning. Se resolvieron con los PRs #51-#56 (`flatted`,
  `cross-spawn`, `js-yaml`, `@humanfs/node`, `semver`, `vite` 8.4.4) y #61
  (`brace-expansion`, `minimatch`, `picomatch`, `@babel/core`, solo lockfile);
  #59 (`rollup`) se cerró por obsoleto. La revisión debe repetirse
  periódicamente. Secret scanning y push protection están habilitados por
  GitHub; los patrones no proveedor y validity checks están deshabilitados.
- **Versiones mayores**: Dependabot ignora los saltos mayores de Node y
  `@types/node` (línea Node 24 LTS); revisar la regla al planificar el salto.
  Las mayores de GitHub Actions (#39-#42) pasan los checks y esperan
  aprobación del propietario.
- **SBOM**: se generan como artefactos temporales del workflow (retención 30
  días); no se firman ni publican como assets de release. La procedencia,
  atestaciones y publicación de artefactos corresponden a `GTM-DEVOPS-006`,
  que depende de la aprobación de `GTM-QA-008` y de autorización expresa.
- **Release**: el candidato sigue sin aprobar por `GTM-QA-006` manual,
  `GTM-SEC-001` en backend, configuración remota y definición de despliegue;
  no se publicó tag, release ni imagen en registro externo.

## Cómo publicar una release (`GTM-DEVOPS-006`)

Requiere que el propietario haya aprobado el candidato (`GTM-QA-008`).

1. En un PR, subir la versión en `package.json` y convertir `[Unreleased]` de
   `CHANGELOG.md` en `[X.Y.Z] - fecha`.
2. Tras el merge, crear y subir el tag `vX.Y.Z` sobre ese commit de `main`
   cuando sus checks estén en verde.
3. `release.yml` comprueba tag, versión, changelog y checks, y crea una release
   en **borrador**. Se adjuntan el SBOM de la imagen y `SHA256SUMS`. No se publica ninguna imagen ni se atestigua su procedencia hasta elegir registro (`GTM-INFRA-009`).
4. Revisar el borrador y publicarlo manualmente.

`workflow_dispatch` ejecuta un ensayo que no crea tag ni release.
