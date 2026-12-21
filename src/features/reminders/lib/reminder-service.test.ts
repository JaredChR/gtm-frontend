import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import { parseUtcDateTime } from "@/lib/date-time";
import {
  mapRecordatorio,
  reminderService,
  toUtcLocalDateTime,
} from "./reminder-service";

vi.mock("@/lib/api-client", () => ({
  apiClient: vi.fn(),
}));

const apiClientMock = vi.mocked(apiClient);

describe("reminderService", () => {
  beforeEach(() => {
    apiClientMock.mockReset();
  });

  it("mapea el recordatorio real manteniendo canal interno y estado", () => {
    const reminder = mapRecordatorio({
      id: 4,
      tareaId: 9,
      programadoPara: "2026-12-20T15:00:00",
      estado: "NOTIFICADO",
      notificadoEn: "2026-12-20T15:00:05",
      leidoEn: null,
      createdAt: "2026-12-19T09:00:00",
    });

    expect(reminder).toMatchObject({
      id: "4",
      taskId: "9",
      remindAt: "2026-12-20T15:00:00",
      channel: "IN_APP",
      status: "NOTIFICADO",
      sent: true,
      notifiedAt: "2026-12-20T15:00:05",
    });
  });

  it("convierte datetime-local a UTC sin zona y lo interpreta al leer", () => {
    const utc = toUtcLocalDateTime("2026-12-20T09:00");
    expect(utc).toMatch(/^2026-12-20T\d{2}:00:00Z$/);
    expect(toUtcLocalDateTime("valor-invalido")).toBe("");
    const parsed = parseUtcDateTime(utc);
    expect(parsed).not.toBeNull();
    expect(parsed?.getTime()).toBe(new Date("2026-12-20T09:00").getTime());
  });

  it("consume y muta los endpoints v2 de recordatorios", async () => {
    apiClientMock.mockResolvedValue([
      {
        id: 1,
        tareaId: 2,
        programadoPara: "2026-12-20T15:00:00",
        estado: "PENDIENTE",
      },
    ]);
    await reminderService.listAll();
    expect(apiClientMock).toHaveBeenCalledWith("/recordatorios");

    apiClientMock.mockResolvedValue([]);
    await reminderService.listByTask("2");
    expect(apiClientMock).toHaveBeenCalledWith("/recordatorios/tarea/2");

    apiClientMock.mockResolvedValue({
      id: 1,
      tareaId: 2,
      programadoPara: "2026-12-20T15:00:00",
      estado: "PENDIENTE",
    });
    await reminderService.create("2", "2026-12-20T15:00:00");
    expect(apiClientMock).toHaveBeenCalledWith("/recordatorios/tarea/2", {
      method: "POST",
      body: { programadoPara: "2026-12-20T15:00:00" },
    });

    apiClientMock.mockResolvedValue({
      id: 1,
      tareaId: 2,
      programadoPara: "2026-12-20T15:00:00",
      estado: "LEIDO",
    });
    await reminderService.markRead("1");
    expect(apiClientMock).toHaveBeenCalledWith("/recordatorios/1/leer", {
      method: "PATCH",
    });

    apiClientMock.mockResolvedValue(undefined);
    await reminderService.remove("1");
    expect(apiClientMock).toHaveBeenCalledWith("/recordatorios/1", {
      method: "DELETE",
    });
  });
});
