import type { components } from "./generated/api-v2";

/**
 * Esquema de transporte de la API v2 tal como lo publica gtm-api en OpenAPI.
 * Los servicios lo adaptan a los modelos de presentación de `src/types`.
 */
export type ApiSchema<Name extends keyof components["schemas"]> = components["schemas"][Name];
