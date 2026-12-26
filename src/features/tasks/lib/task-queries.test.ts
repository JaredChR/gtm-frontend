import { QueryClient } from "@tanstack/react-query";
import type { Task } from "@/types/task";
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

const task = (id: string, version: number, title = "Lectura"): Task => ({
  id,
  title,
  version,
  priority: "MEDIA",
  status: "PENDIENTE",
});

it("deja en las vistas en caché la versión recién guardada", async () => {
  const client = new QueryClient();
  const keys = {
    list: taskKeys.list({ vista: "agenda" }),
    range: taskKeys.range("a", "b"),
    today: taskKeys.today("vencidas", "2026-12-19"),
    detail: taskKeys.detail("1"),
    reminders: ["recordatorios"],
  };
  client.setQueryData(keys.list, { pages: [{ items: [task("1", 3), task("2", 7)] }], pageParams: [0] });
  client.setQueryData(keys.range, [task("1", 3)]);
  client.setQueryData(keys.today, { items: [task("1", 3)], last: true });
  client.setQueryData(keys.detail, task("1", 3));
  client.setQueryData(keys.reminders, [{ id: "1", taskId: "9" }]);

  const saved = task("1", 4, "Lectura final");
  await invalidateTaskViews(client, saved);

  expect(client.getQueryData(keys.list)).toEqual({ pages: [{ items: [saved, task("2", 7)] }], pageParams: [0] });
  expect(client.getQueryData(keys.range)).toEqual([saved]);
  expect(client.getQueryData(keys.today)).toEqual({ items: [saved], last: true });
  expect(client.getQueryData(keys.detail)).toEqual(saved);
  // Los recordatorios tienen sus propios identificadores.
  expect(client.getQueryData(keys.reminders)).toEqual([{ id: "1", taskId: "9" }]);
  // Siguen marcadas para recargarse al mostrarse.
  expect(client.getQueryState(keys.list)?.isInvalidated).toBe(true);
});