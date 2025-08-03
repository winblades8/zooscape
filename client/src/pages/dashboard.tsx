import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import StatsCards from "@/components/dashboard/stats-cards";
import DailyTasksChecklist from "@/components/dashboard/daily-tasks-checklist";
import BeatInspectionTasks from "@/components/dashboard/beat-inspection-tasks";
import RecentActivity from "@/components/dashboard/recent-activity";
import AlertsPanel from "@/components/dashboard/alerts-panel";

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
        subtitle="Range No. 2, Chhatbir Zoo"
      />
      
      <main className="px-4 sm:px-6 lg:px-8 py-8">
        <StatsCards stats={stats} />
        
        {/* Task Checklists */}
        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          <DailyTasksChecklist />
          <BeatInspectionTasks />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentActivity />
          <AlertsPanel />
        </div>
      </main>
    </div>
  );
}
