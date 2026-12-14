import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import { adminService } from "./admin-service";

vi.mock("@/lib/api-client", () => ({
  apiClient: vi.fn(),
}));

const apiClientMock = vi.mocked(apiClient);

describe("adminService", () => {
  beforeEach(() => {
    apiClientMock.mockReset();
  });

  it("consulta la salud administrativa real", async () => {
    apiClientMock.mockResolvedValue({
      status: "UP",
      checkedAt: "2026-12-14T21:00:00",
      components: { db: "UP", diskSpace: "UP" },
    });

    const health = await adminService.getHealth();

    expect(apiClientMock).toHaveBeenCalledWith("/admin/health");
    expect(health.status).toBe("UP");
    expect(health.components.db).toBe("UP");
  });
});
