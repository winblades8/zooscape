import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import StatsCards from "@/components/dashboard/stats-cards";
import DailyTasksChecklist from "@/components/dashboard/daily-tasks-checklist";
import BeatInspectionTasks from "@/components/dashboard/beat-inspection-tasks";
import RecentActivity from "@/components/dashboard/recent-activity";
import AlertsPanel from "@/components/dashboard/alerts-panel";
import TaskStats from "@/components/dashboard/task-stats";
import CompletedTasksTracker from "@/components/dashboard/completed-tasks-tracker";
import SimpleStats from "@/components/dashboard/simple-stats";
import AlertsFromChecklist from "@/components/dashboard/alerts-from-checklist";
export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-zoo-primary"></div>
      </div>
    );
  }

  return (
    <div className="pt-20 lg:pt-0">
      <Header 
        title="Daily Operations Dashboard"
        subtitle="Chhatbir Zoo"
      />
                  <div className="p-6 space-y-6">
      <SimpleStats />
      {/* ...existing code... */}
    </div>

      <main className="px-4 sm:px-6 lg:px-8 py-8">
         {/* <StatsCards stats={stats} />  */}
         <TaskStats /> 
        {/* Task Checklists */}
        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          <DailyTasksChecklist />
          <BeatInspectionTasks />
        </div>
        <CompletedTasksTracker />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* <RecentActivity />
          <AlertsPanel /> */}
        </div>
      </main>
    </div>
  );
}
