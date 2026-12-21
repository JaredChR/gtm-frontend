# ADR-0005 - Tipos de transporte generados desde el OpenAPI de gtm-api

- Estado: Aceptado
- Fecha: 2026-12-21
- Issue: #89

## Contexto

- Los DTO de transporte (`TareaApiDto`, `UsuarioPerfilApiDto`, etc.) se
  escribían a mano en cada servicio a partir de los DTO Java. Nada avisaba si el
  backend cambiaba un campo, y las pruebas usaban fixtures incompletos.
- El plan maestro (AGENTS.md §7) propone el OpenAPI generado y revisado en
  gtm-api como fuente de verdad del contrato.
- El documento publicado no servía para generar tipos: 26 operaciones v2
  declaraban un `ApiResponse` sin tipo, los errores se documentaban con un
  esquema que la API no emite y ningún campo era obligatorio ni anulable. Se
  corrigió en gtm-api#87.

## Decisión

- `openapi/gtm-api-v2.json` es un snapshot versionado y revisado del documento
  `/v3/api-docs`. Solo contiene las rutas `/api/v2/**` y sus esquemas
  alcanzables, sin `servers` y con las claves ordenadas, para que el diff solo
  cambie cuando cambia el contrato.
- `src/types/generated/api-v2.ts` se genera con `openapi-typescript` (dependencia
  de desarrollo, MIT, sin coste en el bundle) desde el snapshot, sin red. No se
  edita a mano.
- Los servicios declaran sus tipos de transporte como alias:
  `type TareaApiDto = ApiSchema<"TareaDto">`. Los modelos de presentación de
  `src/types` (inglés, ids como string) siguen separados y los adaptadores
  `map*` hacen la conversión.
- Comprobaciones:
  - CI (`lint-typecheck-test-build`): `pnpm openapi:check` falla si los tipos no
    corresponden al snapshot.
  - E2E (`pnpm test:e2e:stack`, que levanta gtm-api `main`):
    `scripts/openapi.mjs check-snapshot` falla si la API real difiere del snapshot.

## Flujo para cambiar el contrato

1. Cambiar el backend y fusionar su PR primero (el E2E del frontend usa `main`).
2. Con la API levantada: `pnpm openapi:snapshot && pnpm openapi:types`.
3. Revisar el diff del snapshot, ajustar adaptadores y pruebas, y abrir el PR.

## Consecuencias

- Un cambio de contrato sin actualizar el frontend rompe el E2E en lugar de
  aparecer en producción.
- Los fixtures de prueba tipados con los esquemas deben incluir todos los campos
  que la API envía siempre.
- `EtiquetaDto` y `SubtareaDto` son también cuerpos de petición, por lo que su
  `id` es opcional en los tipos generados.
- El cliente HTTP (`apiClient<T>`) sigue tipándose por llamada; no se adopta un
  cliente generado (`openapi-fetch`) para no cambiar el manejo de sesión, CSRF y
  refresh de ADR-0001.
