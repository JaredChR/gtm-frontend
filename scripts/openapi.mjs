// Contrato de transporte generado desde el OpenAPI revisado de gtm-api (ADR-0005).
//
//   node scripts/openapi.mjs snapshot        descarga /v3/api-docs y actualiza el snapshot
//   node scripts/openapi.mjs check-snapshot  falla si la API en ejecución difiere del snapshot
//   node scripts/openapi.mjs types           regenera los tipos desde el snapshot (sin red)
//   node scripts/openapi.mjs check-types     falla si los tipos no corresponden al snapshot
//
// OPENAPI_URL cambia el origen (por defecto http://localhost:2828/v3/api-docs);
// también acepta file:/// para un documento exportado.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SNAPSHOT_FILE = path.join(repoRoot, "openapi", "gtm-api-v2.json");
export const TYPES_FILE = path.join(repoRoot, "src", "types", "generated", "api-v2.ts");
const DEFAULT_URL = "http://localhost:2828/v3/api-docs";
const PATH_PREFIX = "/api/v2/";

const HEADER = `/**
 * Tipos de transporte de la API v2 de GTM.
 *
 * ARCHIVO GENERADO: no editar a mano. Se genera desde openapi/gtm-api-v2.json
 * con \`pnpm openapi:types\`. Para actualizar el snapshot desde la API en
 * ejecución: \`pnpm openapi:snapshot\`. Ver docs/adr/0005-tipos-desde-openapi.md.
 */

`;

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, sortKeys(value[key])]),
    );
  }
  return value;
}

function collectRefs(value, found) {
  if (Array.isArray(value)) {
    value.forEach((item) => collectRefs(item, found));
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key === "$ref" && typeof child === "string") {
        const match = child.match(/^#\/components\/schemas\/(.+)$/);
        if (match) found.add(match[1]);
      } else {
        collectRefs(child, found);
      }
    }
  }
}

/**
 * Deja solo la superficie v2 y elimina lo que depende del entorno (servers) para
 * que el snapshot sea estable entre máquinas y solo cambie con el contrato.
 */
export function normalizeDocument(document) {
  const paths = Object.fromEntries(
    Object.entries(document.paths ?? {}).filter(([route]) => route.startsWith(PATH_PREFIX)),
  );
  const allSchemas = document.components?.schemas ?? {};
  const reachable = new Set();
  collectRefs(paths, reachable);
  const pending = [...reachable];
  while (pending.length > 0) {
    const name = pending.pop();
    const nested = new Set();
    collectRefs(allSchemas[name], nested);
    for (const ref of nested) {
      if (!reachable.has(ref)) {
        reachable.add(ref);
        pending.push(ref);
      }
    }
  }
  const missing = [...reachable].filter((name) => !(name in allSchemas));
  if (missing.length > 0) {
    throw new Error(`El documento referencia esquemas inexistentes: ${missing.join(", ")}`);
  }
  const schemas = Object.fromEntries([...reachable].map((name) => [name, allSchemas[name]]));
  const rest = { ...document };
  delete rest.servers;
  return sortKeys({
    ...rest,
    paths,
    components: { ...document.components, schemas },
  });
}

export function serialize(document) {
  return `${JSON.stringify(document, null, 2)}\n`;
}

async function fetchDocument(url) {
  if (url.startsWith("file:")) {
    return JSON.parse(readFileSync(fileURLToPath(url), "utf8"));
  }
  let response;
  try {
    response = await fetch(url, { headers: { Accept: "application/json" } });
  } catch (error) {
    throw new Error(
      `No se pudo conectar con ${url}. Levanta la API (node scripts/demo-up.mjs en gtm-api) o define OPENAPI_URL.`,
      { cause: error },
    );
  }
  if (!response.ok) throw new Error(`${url} respondió HTTP ${response.status}.`);
  return response.json();
}

export async function generateTypes(snapshotFile = SNAPSHOT_FILE) {
  const { default: openapiTS, astToString } = await import("openapi-typescript");
  // Las propiedades sin "required" quedan opcionales y las anulables llegan como
  // `T | null` gracias al tipo OpenAPI 3.1 ["T", "null"].
  const ast = await openapiTS(pathToFileURL(snapshotFile));
  return HEADER + astToString(ast);
}

function readText(file) {
  return readFileSync(file, "utf8").replace(/\r\n/g, "\n");
}

async function main(command) {
  const url = process.env.OPENAPI_URL ?? DEFAULT_URL;
  switch (command) {
    case "snapshot": {
      const document = normalizeDocument(await fetchDocument(url));
      writeFileSync(SNAPSHOT_FILE, serialize(document), "utf8");
      console.log(`Snapshot actualizado desde ${url}. Ejecuta ahora: pnpm openapi:types`);
      return 0;
    }
    case "check-snapshot": {
      const live = serialize(normalizeDocument(await fetchDocument(url)));
      if (live !== readText(SNAPSHOT_FILE)) {
        console.error(
          `El contrato de ${url} difiere de openapi/gtm-api-v2.json.\n` +
            "Revisa el cambio de la API y actualiza con: pnpm openapi:snapshot && pnpm openapi:types",
        );
        return 1;
      }
      console.log("El snapshot OpenAPI coincide con la API en ejecución.");
      return 0;
    }
    case "types": {
      writeFileSync(TYPES_FILE, await generateTypes(), "utf8");
      console.log(`Tipos generados en ${path.relative(repoRoot, TYPES_FILE)}.`);
      return 0;
    }
    case "check-types": {
      if ((await generateTypes()) !== readText(TYPES_FILE)) {
        console.error(
          "src/types/generated/api-v2.ts no corresponde a openapi/gtm-api-v2.json.\n" +
            "No edites el archivo generado; ejecuta: pnpm openapi:types",
        );
        return 1;
      }
      console.log("Los tipos generados corresponden al snapshot.");
      return 0;
    }
    default:
      console.error("Uso: node scripts/openapi.mjs <snapshot|check-snapshot|types|check-types>");
      return 2;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv[2]).then(
    (code) => process.exit(code),
    (error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    },
  );
}
