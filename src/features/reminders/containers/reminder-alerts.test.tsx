import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { renderWithProviders } from "@/test/test-utils";
import type { Reminder } from "@/types/reminder";
import { nextPollDelay } from "../lib/reminder-alert";
import { ReminderAlerts } from "./reminder-alerts";

const mocks = vi.hoisted(() => ({ list: vi.fn(), read: vi.fn(), sound: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("../lib/reminder-service", () => ({ reminderService: { listAll: mocks.list, markRead: mocks.read } }));
vi.mock("@/features/tasks/lib/task-service", () => ({
  taskService: { get: vi.fn().mockResolvedValue({ id: "7", title: "Entregar ensayo" }) },
}));
vi.mock("@/features/auth/lib/auth-service", () => ({ authService: { getSession: vi.fn().mockResolvedValue(null) } }));

const reminder = (id: string, status: Reminder["status"], remindAt = "2026-12-22T18:00:00Z"): Reminder => ({
  id, taskId: "7", remindAt, channel: "IN_APP", status, sent: status !== "PENDIENTE",
});

describe("ReminderAlerts", () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.sound.mockClear();
    vi.stubGlobal("AudioContext", mocks.sound);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("muestra el aviso, suena una sola vez y lo marca leído", async () => {
    mocks.list.mockResolvedValue([reminder("1", "NOTIFICADO"), reminder("2", "PENDIENTE", "2099-01-01T00:00:00Z")]);
    const { queryClient } = renderWithProviders(<ReminderAlerts />);
    expect(await screen.findByText("Entregar ensayo")).toBeVisible();
    await queryClient.invalidateQueries({ queryKey: ["recordatorios"] });
    expect(mocks.sound).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Entendido" }));
    await waitFor(() => expect(mocks.read).toHaveBeenCalledWith("1"));
    expect(screen.queryByText("Entregar ensayo")).not.toBeInTheDocument();
  });

  it("no suena si el sonido está desactivado", async () => {
    localStorage.setItem("gtm_reminder_sound", "off");
    mocks.list.mockResolvedValue([reminder("1", "NOTIFICADO")]);
    renderWithProviders(<ReminderAlerts />);
    expect(await screen.findByText("Entregar ensayo")).toBeVisible();
    expect(mocks.sound).not.toHaveBeenCalled();
  });

  it("consulta cuando vence el próximo y no insiste con los abandonados", () => {
    const due = (ms: number) => [reminder("1", "PENDIENTE", new Date(Date.now() + ms).toISOString())];
    expect(nextPollDelay(undefined)).toBe(60_000);
    expect(nextPollDelay(due(20_000))).toBeGreaterThan(18_000);
    expect(nextPollDelay(due(20_000))).toBeLessThan(22_000);
    expect(nextPollDelay(due(-5_000))).toBe(3_000);
    expect(nextPollDelay(due(-600_000))).toBe(60_000);
  });
});
