import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { ApiClientError } from "@/lib/api-client";
import { setAppTimeZone } from "@/lib/time-zone";
import { renderWithProviders } from "@/test/test-utils";
import type { Task } from "@/types/task";
import { TaskDetailContainer } from "./task-detail-container";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  update: vi.fn(),
  save: vi.fn(),
  remove: vi.fn(),
  labels: vi.fn(),
  subtasks: vi.fn(),
  subtaskUpdate: vi.fn(),
  subtaskCreate: vi.fn(),
  reminders: vi.fn(),
  attachments: vi.fn(),
  upload: vi.fn(),
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, replace: vi.fn() }),
  usePathname: () => "/tareas/9",
}));
vi.mock("../lib/task-service", () => ({
  taskService: {
    get: mocks.get,
    update: mocks.update,
    save: mocks.save,
    remove: mocks.remove,
  },
}));
vi.mock("@/features/labels/lib/label-service", () => ({
  labelService: { list: mocks.labels },
}));
vi.mock("@/features/subtasks/lib/subtask-service", () => ({
  subtaskService: {
    list: mocks.subtasks,
    create: mocks.subtaskCreate,
    update: mocks.subtaskUpdate,
    remove: vi.fn(),
  },
}));
vi.mock(
  "@/features/reminders/lib/reminder-service",
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    reminderService: {
      listByTask: mocks.reminders,
      create: vi.fn(),
      markRead: vi.fn(),
      remove: vi.fn(),
    },
  }),
);
vi.mock("@/features/attachments/lib/attachment-service", () => ({
  attachmentService: {
    list: mocks.attachments,
    upload: mocks.upload,
    remove: vi.fn(),
    download: vi.fn(),
  },
}));
vi.mock("@/features/auth/lib/auth-service", () => ({
  authService: {
    getSession: vi.fn().mockRejectedValue(new Error("anon")),
    logout: vi.fn(),
  },
}));

const task: Task = {
  id: "9",
  title: "Informe de laboratorio",
  description: "Medir el periodo del péndulo",
  priority: "ALTA",
  status: "PENDIENTE",
  dueDate: "2026-12-22T15:30:00Z",
  labels: [{ id: "4", name: "Física", color: "#24547A" }],
  subtasks: [],
  reminders: [],
  attachments: [],
};

describe("TaskDetailContainer", () => {
  beforeEach(() => {
    mocks.get.mockReset().mockResolvedValue(task);
    mocks.update.mockReset().mockResolvedValue(task);
    mocks.save
      .mockReset()
      .mockResolvedValue({ ...task, title: "Informe final" });
    mocks.remove.mockReset().mockResolvedValue(undefined);
    mocks.push.mockReset();
    mocks.labels.mockResolvedValue([
      { id: "4", name: "Física", color: "#24547A" },
      { id: "5", name: "Química", color: "#7A2454" },
    ]);
    mocks.subtasks.mockResolvedValue([
      { id: "1", title: "Tomar medidas", completed: true },
      { id: "2", title: "Redactar conclusiones", completed: false },
    ]);
    mocks.reminders.mockResolvedValue([]);
    mocks.attachments.mockResolvedValue([]);
  });

  it("presenta la tarea con su prioridad, materias y progreso de subtareas", async () => {
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Informe de laboratorio",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Medir el periodo del péndulo"),
    ).toBeInTheDocument();
    expect(screen.getByText("Prioridad alta")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Física" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Química" })).not.toBeChecked();
    expect(await screen.findByText("1 de 2")).toBeInTheDocument();
  });

  it("acepta 8 MB exactos y descarta la selección al superar el límite por un byte", async () => {
    renderWithProviders(<TaskDetailContainer taskId="9" />);
    const input = await screen.findByLabelText("Adjuntar archivo");
    const limit = new File([new Uint8Array(8_000_000)], "limite.pdf", { type: "application/pdf" });
    await userEvent.upload(input, limit);
    expect(screen.getByText("limite.pdf")).toBeVisible();
    await userEvent.upload(input, new File([limit, "x"], "exceso.pdf", { type: "application/pdf" }));
    expect(screen.getByText("El archivo excede el tamaño máximo de 8 MB.")).toBeVisible();
    expect(screen.queryByText("limite.pdf")).not.toBeInTheDocument();
    expect(mocks.upload).not.toHaveBeenCalled();
  });

  it("permite revisar y cancelar un adjunto antes de enviarlo", async () => {
    renderWithProviders(<TaskDetailContainer taskId="9" />);
    const input = await screen.findByLabelText("Adjuntar archivo");
    const file = new File(["Notas"], "apuntes.txt", { type: "text/plain" });
    await userEvent.upload(input, file);
    expect(mocks.upload).not.toHaveBeenCalled();
    expect(screen.getByText("apuntes.txt")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByText("apuntes.txt")).not.toBeInTheDocument();
    await userEvent.upload(input, file);
    await userEvent.click(
      screen.getByRole("button", { name: "Subir adjunto" }),
    );
    await waitFor(() => expect(mocks.upload).toHaveBeenCalledWith("9", file));
  });

  it("marca una subtarea al instante y la revierte si falla el guardado", async () => {
    let reject: (error: Error) => void = () => {};
    mocks.subtaskUpdate.mockReturnValue(new Promise((_, fail) => (reject = fail)));
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    const step = await screen.findByRole("checkbox", { name: /Redactar conclusiones/ });
    await userEvent.click(step);
    expect(step).toBeChecked();
    expect(screen.getByText("2 de 2")).toBeInTheDocument();
    // Las demás subtareas siguen disponibles mientras se guarda.
    expect(screen.getByRole("checkbox", { name: /Tomar medidas/ })).toBeEnabled();

    reject(new Error("fallo"));
    await waitFor(() => expect(step).not.toBeChecked());
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("devuelve al campo el paso que no se pudo guardar", async () => {
    mocks.subtaskCreate.mockRejectedValue(new Error("fallo"));
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    const field = await screen.findByRole("textbox", { name: /subtarea|paso/i });
    await userEvent.type(field, "Citar fuentes{Enter}");
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(field).toHaveValue("Citar fuentes");
  });

  it("una recarga fallida avisa sin destruir lo que se está editando", { timeout: 8000 }, async () => {
    const { queryClient } = renderWithProviders(<TaskDetailContainer taskId="9" />);
    await userEvent.click(await screen.findByRole("button", { name: "Editar" }));
    const title = within(await screen.findByRole("dialog")).getByLabelText("Título");
    await userEvent.type(title, " v2");

    mocks.get.mockRejectedValue(new ApiClientError("x", 503));
    act(() => void queryClient.invalidateQueries({ queryKey: ["tarea", "9"] }));

    expect(await screen.findByText("No se pudo cargar la tarea", { exact: false }, { timeout: 5000 })).toBeInTheDocument();
    expect(title).toBeInTheDocument();
    expect(title).toHaveValue("Informe de laboratorio v2");
  });

  it("asigna una materia al marcarla", async () => {
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    await userEvent.click(
      await screen.findByRole("checkbox", { name: "Química" }),
    );
    await waitFor(() =>
      expect(mocks.update).toHaveBeenCalledWith("9", { etiquetasIds: [4, 5] }),
    );
  });

  it("marca la tarea como completada desde la acción principal", async () => {
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Marcar como completada" }),
    );
    await waitFor(() =>
      expect(mocks.update).toHaveBeenCalledWith("9", { estado: "COMPLETADA" }),
    );
  });

  it("completa y cambia materias con la versión leída, y recarga ante un conflicto", async () => {
    mocks.get.mockResolvedValueOnce({ ...task, version: 3 }).mockResolvedValue({ ...task, version: 8 });
    mocks.update.mockRejectedValueOnce(new ApiClientError("x", 409, { codigo: "CONCURRENT_MODIFICATION" }));
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    await userEvent.click(await screen.findByRole("button", { name: "Marcar como completada" }));
    expect(await screen.findByText(/Alguien cambió estos datos/)).toBeInTheDocument();
    await waitFor(() => expect(mocks.get).toHaveBeenCalledTimes(2));

    await userEvent.click(screen.getByRole("checkbox", { name: "Química" }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledTimes(2));
    expect(mocks.update.mock.calls).toEqual([
      ["9", { estado: "COMPLETADA", version: 3 }],
      ["9", { etiquetasIds: [4, 5], version: 8 }],
    ]);
  });

  it("edita en un diálogo y confirma el guardado en la página", async () => {
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Editar" }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Editar tarea" });
    const title = within(dialog).getByLabelText("Título");
    expect(title).toHaveValue("Informe de laboratorio");

    await userEvent.clear(title);
    await userEvent.type(title, "Informe final");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Guardar cambios" }),
    );

    await waitFor(() =>
      expect(mocks.save).toHaveBeenCalledWith(
        "9",
        expect.objectContaining({ titulo: "Informe final" }),
      ),
    );
    expect(
      await screen.findByText("Tarea actualizada correctamente."),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("no cambia el vencimiento al guardar sin tocarlo, aunque su hora se repita", async () => {
    // Las 02:30 ocurren dos veces el 31/10/2027 en Madrid; esta es la primera.
    setAppTimeZone("Europe/Madrid");
    mocks.get.mockResolvedValue({ ...task, dueDate: "2027-10-31T00:30:15Z" });
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    await userEvent.click(await screen.findByRole("button", { name: "Editar" }));
    const dialog = await screen.findByRole("dialog", { name: "Editar tarea" });
    setAppTimeZone("Europe/Madrid");
    await userEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() =>
      expect(mocks.save).toHaveBeenCalledWith(
        "9",
        expect.objectContaining({ fechaVencimiento: "2027-10-31T00:30:15Z" }),
      ),
    );
    setAppTimeZone(null);
  });

  it("envía la versión con la que se abrió la edición", async () => {
    mocks.get.mockResolvedValue({ ...task, version: 3 });
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    await userEvent.click(await screen.findByRole("button", { name: "Editar" }));
    const dialog = await screen.findByRole("dialog", { name: "Editar tarea" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() =>
      expect(mocks.save).toHaveBeenCalledWith("9", expect.objectContaining({ version: 3 })),
    );
  });

  it("avisa de una edición obsoleta sin cerrar el diálogo ni perder lo escrito", async () => {
    mocks.get.mockResolvedValue({ ...task, version: 3 });
    mocks.save.mockRejectedValue(
      new ApiClientError("El recurso fue modificado por otra sesión.", 409, {
        success: false,
        codigo: "CONCURRENT_MODIFICATION",
      }),
    );
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    await userEvent.click(await screen.findByRole("button", { name: "Editar" }));
    const dialog = await screen.findByRole("dialog", { name: "Editar tarea" });
    const title = within(dialog).getByLabelText("Título");
    await userEvent.clear(title);
    await userEvent.type(title, "Mi versión");
    await userEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));

    expect(
      await within(dialog).findByText(
        "Esta tarea cambió en otra pestaña o dispositivo. Copia tus cambios si los necesitas, cancela y vuelve a abrir la edición para ver la versión actual.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Editar tarea" })).toBeInTheDocument();
    expect(title).toHaveValue("Mi versión");
    expect(screen.queryByText("El recurso fue modificado por otra sesión.")).not.toBeInTheDocument();
  });

  it("pide confirmación para eliminar y vuelve al listado", async () => {
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Eliminar tarea" }),
    );
    const dialog = await screen.findByRole("alertdialog");
    expect(mocks.remove).not.toHaveBeenCalled();

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Eliminar tarea" }),
    );
    await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith("9"));
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/tareas"));
  });

  it("distingue un fallo de conexión de una tarea inexistente", { timeout: 8000 }, async () => {
    mocks.get.mockRejectedValue(new TypeError("Failed to fetch"));
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    // Los fallos de red se reintentan dos veces antes de mostrarse.
    const alert = await screen.findByRole("alert", {}, { timeout: 5000 });
    expect(alert).toHaveTextContent("No se pudo cargar la tarea");
    expect(alert).not.toHaveTextContent("No se encontró");
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
  });

  it("explica cuando la tarea no existe y ofrece volver", async () => {
    mocks.get.mockRejectedValue(new ApiClientError("Tarea no encontrada", 404));
    renderWithProviders(<TaskDetailContainer taskId="9" />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se encontró la tarea",
    );
    expect(screen.getByRole("link", { name: /Mis tareas/ })).toHaveAttribute(
      "href",
      "/tareas",
    );
  });
});
