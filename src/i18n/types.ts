export type Language = "es" | "en";

export type Messages = Record<string, string>;

/** Catálogo de un dominio con los mismos textos en cada idioma. */
export type Catalog = Record<Language, Messages>;
