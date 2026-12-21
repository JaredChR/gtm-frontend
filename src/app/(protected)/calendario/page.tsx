import type { Metadata } from "next";
import { CalendarPageContainer } from "@/features/calendar/containers/calendar-page-container";

export const metadata: Metadata = {
  title: "Calendario",
};

export default function CalendarPage() {
  return <CalendarPageContainer />;
}
