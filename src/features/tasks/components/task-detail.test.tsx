import { screen } from "@testing-library/react";
import { renderWithProviders } from "@/test/test-utils";
import type { Task } from "@/types/task";
import { TaskDetail } from "./task-detail";

const task: Task = {
  id: "1",
  title: "Preparar examen",
  priority: "ALTA",
  status: "PENDIENTE",
  labels: [],
  subtasks: [],
  reminders: [],
  attachments: [],
};

describe("TaskDetail", () => {
  it("traduce prioridad y estado en español", () => {
    renderWithProviders(<TaskDetail task={task} />);
    expect(screen.getByText("Prioridad alta")).toBeInTheDocument();
    expect(screen.getByText("Pendiente")).toBeInTheDocument();
    expect(screen.queryByText("ALTA")).not.toBeInTheDocument();
    expect(screen.queryByText("PENDIENTE")).not.toBeInTheDocument();
  });

  it("traduce prioridad y estado en inglés", () => {
    localStorage.setItem("gtm_lang", "en");
    renderWithProviders(<TaskDetail task={{ ...task, status: "COMPLETADA", priority: "BAJA" }} />);
    expect(screen.getByText("Low priority")).toBeInTheDocument();
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  it("indica con texto que una tarea pendiente está vencida", () => {
    renderWithProviders(
      <TaskDetail
        task={{ ...task, dueDate: "2026-12-01T12:00:00Z" }}
        now={new Date("2026-12-20T12:00:00Z")}
      />,
    );
    expect(screen.getByText("Vencida")).toBeInTheDocument();
  });
});
