import { apiClient } from "@/lib/api-client";

export interface AdminHealth {
  status: string;
  checkedAt: string;
  components: Record<string, string>;
}

export const adminService = {
  async getHealth(): Promise<AdminHealth> {
    return apiClient<AdminHealth>("/admin/health");
  },
};
