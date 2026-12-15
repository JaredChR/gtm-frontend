# Cadena de suministro y reproducibilidad (`GTM-DEP-007`)

- Fecha: 2026-12-15
- Decisión: fijar acciones de GitHub por SHA completo y bases de contenedor por
  digest; Dependabot cubre `npm`, `docker` y `github-actions`.

## Acciones fijadas (`ci.yml` y `e2e.yml`)

| Acción | Referencia fijada | Versión legible |
|---|---|---|
| `actions/checkout` | `11d5960a326750d5838078e36cf38b85af677262` | v4 |
| `pnpm/action-setup` | `b906affcce14559ad1aafd4ab0e942779e9f58b1` | v4 |
| `actions/setup-node` | `49933ea5288caeca8642d1e84afbd3f7d6820020` | v4 |
| `actions/upload-artifact` | `ea165f8d65b6e75b540449e92b4886f43607fa02` | v4 |

## Imágenes fijadas

| Uso | Referencia | Digest |
|---|---|---|
| Builder y runtime Next.js | `node:24-alpine` | `sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4` |
| Lint Dockerfile | `hadolint/hadolint:v2.12.0` | `sha256:30a8fd2e785ab6176eed53f74769e04f125afb2f74a6c52aef7d463583b6d45e` |
| Dockerfile syntax | `docker/dockerfile:1` | `sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183` |

`ci.yml` valida el Dockerfile con `hadolint` fijado; `e2e.yml` construye la
imagen del frontend dentro de la pila Compose efímera.

## Procedimiento de actualización

1. Revisar notas de versión y compatibilidad con Node 24/pnpm 12/runners.
2. Resolver SHA/digest nuevo con `git ls-remote` o
   `docker buildx imagetools inspect`.
3. Actualizar workflow/Dockerfile conservando el comentario de versión.
4. Ejecutar `pnpm lint`, `tsc`, `test`, `build` y `pnpm test:e2e:stack`.
5. Dependabot semanal propone cambios; las actualizaciones mayores requieren
   validación explícita.

## Limitaciones residuales

- Escaneo automático de vulnerabilidades de imagen/SBOM en CI pendiente de las
  tareas de seguridad/DevOps/release.
