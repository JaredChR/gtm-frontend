"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarPreview } from "../components/calendar-preview";
import { calendarService } from "../lib/calendar-service";

export function CalendarOverviewContainer() {
  const proximosQuery = useQuery({
    queryKey: ["calendario", "proximos", 7],
    queryFn: () => calendarService.listUpcoming(7),
  });

  return (
    <CalendarPreview
      tasks={proximosQuery.data ?? []}
      loading={proximosQuery.isPending}
      error={proximosQuery.isError}
      onRetry={() => proximosQuery.refetch()}
    />
  );
}
