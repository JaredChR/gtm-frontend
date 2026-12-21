import { act, fireEvent, screen, within } from "@testing-library/react";
import { renderWithProviders } from "@/test/test-utils";
import { AgendaPreview } from "./agenda-preview";

function renderPreview(reducedMotion = false) {
  const motion = Object.assign(new EventTarget(), { matches: reducedMotion });
  vi.stubGlobal("matchMedia", (query: string) =>
    query.includes("reduced-motion") ? motion : { matches: false },
  );
  let visibility: IntersectionObserverCallback;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        visibility = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  renderWithProviders(<AgendaPreview />);
  const show = (visible: boolean) =>
    act(() => {
      visibility(
        [{ isIntersecting: visible, intersectionRatio: visible ? 1 : 0 } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });
  show(true);
  return { show, motion };
}

const nextStep = () => act(() => vi.advanceTimersToNextTimer());

describe("Vista previa de la semana", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("solo permite controlar la reproducción; las tareas y fechas son de lectura", () => {
    renderPreview();
    const preview = screen.getByRole("figure");
    expect(within(preview).getAllByRole("button")).toHaveLength(1);
    expect(
      preview.querySelector("input, select, textarea, form, [contenteditable], [draggable]"),
    ).toBeNull();
    expect(within(preview).queryByRole("tab")).toBeNull();
    const task = screen.getByText("Laboratorio de física");
    fireEvent.pointerDown(task);
    fireEvent.click(task);
    expect(screen.getByRole("button", { name: "Pausar demostración" })).toBeVisible();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
  });

  it("acumula el progreso entre días y reinicia la semana después del viernes", () => {
    renderPreview();
    const progress = screen.getByRole("progressbar");
    expect(progress).toHaveAttribute("aria-valuemax", "15");
    nextStep();
    expect(progress).toHaveAttribute("aria-valuenow", "2");
    nextStep();
    nextStep();
    expect(screen.getByText("Leer capítulo 4: cinemática")).toBeVisible();
    expect(progress).toHaveAttribute("aria-valuenow", "3");
    for (let step = 0; step < 15; step++) nextStep();
    expect(screen.getByText("Presentar el proyecto")).toBeVisible();
    expect(progress).toHaveAttribute("aria-valuenow", "15");
    nextStep();
    expect(screen.getByText("Laboratorio de física")).toBeVisible();
    expect(progress).toHaveAttribute("aria-valuenow", "0");
  });

  it("celebra la semana completa solo al llegar al viernes y sin icono genérico", () => {
    renderPreview();
    const preview = screen.getByRole("figure");
    expect(preview.querySelector(".lucide-calendar-days")).toBeNull();
    expect(screen.queryByText("¡Semana lista!")).toBeNull();
    for (let step = 0; step < 17; step++) nextStep();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "14");
    expect(screen.queryByText("¡Semana lista!")).toBeNull();
    nextStep();
    expect(screen.getByText("¡Semana lista!")).toBeVisible();
    expect(screen.getByRole("progressbar")).toHaveAccessibleName("Tareas completadas");
  });

  it("congela el avance fuera de pantalla y conserva la pausa manual al volver", () => {
    const { show } = renderPreview();
    const progress = screen.getByRole("progressbar");
    show(false);
    act(() => vi.advanceTimersByTime(30000));
    expect(progress).toHaveAttribute("aria-valuenow", "1");
    show(true);
    nextStep();
    fireEvent.click(screen.getByRole("button", { name: "Pausar demostración" }));
    show(false);
    show(true);
    act(() => vi.advanceTimersByTime(30000));
    expect(progress).toHaveAttribute("aria-valuenow", "2");
    fireEvent.click(screen.getByRole("button", { name: "Reproducir demostración" }));
    nextStep();
    expect(progress).toHaveAttribute("aria-valuenow", "3");
  });

  it("respeta el movimiento reducido al abrir y al cambiar la preferencia", () => {
    const { motion } = renderPreview(true);
    const progress = screen.getByRole("progressbar");
    act(() => vi.advanceTimersByTime(30000));
    expect(progress).toHaveAttribute("aria-valuenow", "1");
    fireEvent.click(screen.getByRole("button", { name: "Reproducir demostración" }));
    nextStep();
    expect(progress).toHaveAttribute("aria-valuenow", "2");
    act(() => motion.dispatchEvent(new Event("change")));
    expect(screen.getByRole("button", { name: "Reproducir demostración" })).toBeVisible();
  });
});
