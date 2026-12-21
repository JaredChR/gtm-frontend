import { QueryClient } from "@tanstack/react-query";
import { invalidateTaskViews, taskKeys } from "./task-queries";

function seed(client: QueryClient, keys: unknown[][]) {
  for (const key of keys) client.setQueryData(key, []);
}

describe("invalidateTaskViews", () => {
  it("invalida todas las vistas que muestran tareas tras una mutación", async () => {
    const client = new QueryClient();
    const affected = [
      ["tareas", { search: "" }],
      ["tareas", "estadisticas"],
      ["tarea", "5"],
      ["calendario", "2026-12-01", "2026-12-31"],
      ["calendario", "proximos", 7],
      ["hoy", "vencidas", "2026-12-19"],
      ["recordatorios"],
    ];
    seed(client, affected);
    client.setQueryData(["perfil"], {});

    await invalidateTaskViews(client);

    for (const key of affected) {
      expect(client.getQueryState(key)?.isInvalidated, JSON.stringify(key)).toBe(true);
    }
    expect(client.getQueryState(["perfil"])?.isInvalidated).toBe(false);
  });

  it("expone claves estables para listados y detalle", () => {
    expect(taskKeys.detail("3")).toEqual(["tarea", "3"]);
    expect(taskKeys.stats()).toEqual(["tareas", "estadisticas"]);
    expect(taskKeys.range("a", "b")).toEqual(["calendario", "a", "b"]);
  });
});
