import type { Metadata } from "next";
import { TodayContainer } from "@/features/dashboard/containers/today-container";

export const metadata: Metadata = {
  title: "Hoy",
};

export default function DashboardPage() {
  return <TodayContainer />;
}
