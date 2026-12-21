import { describe, expect, it } from "vitest";
import type { Task } from "@/types/task";
import { groupTasksByDue } from "./task-groups";

// Domingo 20 de diciembre de 2026, 15:00 en hora local.
const now = new Date(2026, 11, 20, 15, 0);

function task(id: string, due: Date | null, status: Task["status"] = "PENDIENTE", createdAt?: string): Task {
  return {
    id,
    title: `Tarea ${id}`,
    priority: "MEDIA",
    status,
    dueDate: due ? due.toISOString() : undefined,
    labels: [],
    subtasks: [],
    reminders: [],
    attachments: [],
    createdAt,
  };
}

describe("groupTasksByDue", () => {
  it("ordena las pendientes en vencidas, hoy, mañana, esta semana, más adelante y sin fecha", () => {
    const groups = groupTasksByDue(
      [
        task("later", new Date(2026, 11, 29, 9)),
        task("nodate", null),
        task("today-late", new Date(2026, 11, 20, 20)),
        task("overdue", new Date(2026, 11, 18, 18)),
        task("tomorrow", new Date(2026, 11, 21, 9)),
        task("today-early", new Date(2026, 11, 20, 10)),
        task("week", new Date(2026, 11, 25, 14)),
        task("edge-week", new Date(2026, 11, 26, 23, 59)),
        task("edge-later", new Date(2026, 11, 27, 0, 0)),
      ],
      now,
    );

    expect(groups.map((group) => [group.key, group.tasks.map((item) => item.id)])).toEqual([
      ["overdue", ["overdue"]],
      ["today", ["today-early", "today-late"]],
      ["tomorrow", ["tomorrow"]],
      ["week", ["week", "edge-week"]],
      ["later", ["edge-later", "later"]],
      ["nodate", ["nodate"]],
    ]);
  });

  it("separa las terminadas al final, las más recientes primero, y omite grupos vacíos", () => {
    const groups = groupTasksByDue(
      [
        task("old-done", new Date(2026, 11, 1), "COMPLETADA"),
        task("pending", new Date(2026, 11, 20, 18)),
        task("cancelled", new Date(2026, 11, 19), "CANCELADA"),
        task("new-done", new Date(2026, 11, 19, 12), "COMPLETADA"),
      ],
      now,
    );

    expect(groups.map((group) => [group.key, group.tasks.map((item) => item.id)])).toEqual([
      ["today", ["pending"]],
      ["done", ["new-done", "cancelled", "old-done"]],
    ]);
  });

  it("ordena las tareas sin fecha de la más nueva a la más antigua", () => {
    const groups = groupTasksByDue(
      [task("a", null, "PENDIENTE", "2026-12-01T10:00:00Z"), task("b", null, "PENDIENTE", "2026-12-10T10:00:00Z")],
      now,
    );
    expect(groups[0].tasks.map((item) => item.id)).toEqual(["b", "a"]);
  });
});
