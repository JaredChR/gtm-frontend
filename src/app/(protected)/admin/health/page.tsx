import type { Metadata } from "next";
import { HealthStatusContainer } from "@/features/admin/containers/health-status-container";

export const metadata: Metadata = {
  title: "Estado del sistema",
};

export default function HealthPage() {
  return <HealthStatusContainer />;
}
