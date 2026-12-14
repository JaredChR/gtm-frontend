import { CalendarOverviewContainer } from "@/features/calendar/containers/calendar-overview-container";
import { DashboardOverviewContainer } from "@/features/dashboard/containers/dashboard-overview-container";
import { ReminderListContainer } from "@/features/reminders/containers/reminder-list-container";
import { TaskListContainer } from "@/features/tasks/containers/task-list-container";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <DashboardOverviewContainer />
      <TaskListContainer />
      <div className="grid gap-4 md:grid-cols-2">
        <CalendarOverviewContainer />
        <ReminderListContainer />
      </div>
    </div>
  );
}
