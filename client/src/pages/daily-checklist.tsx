import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import DailyChecklistForm from "@/components/forms/daily-checklist-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, FileText } from "lucide-react";

export default function DailyChecklist() {
  const { data: todaysChecklist } = useQuery({
    queryKey: ["/api/daily-checklists/today"],
  });

  const { data: allChecklists } = useQuery({
    queryKey: ["/api/daily-checklists"],
  });

  return (
    <div className="pt-20 lg:pt-0">
      <Header 
        title="Daily Checklist"
        subtitle="Animal Care and Monitoring Tasks"
      />
      
      <main className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Status</CardTitle>
              {todaysChecklist?.status === "submitted" ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <Clock className="h-4 w-4 text-yellow-600" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {todaysChecklist?.status === "submitted" ? "Completed" : "In Progress"}
              </div>
              <p className="text-xs text-muted-foreground">
                {todaysChecklist ? 
                  `Last updated ${new Date(todaysChecklist.updatedAt).toLocaleTimeString()}` :
                  "Not started yet"
                }
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Week</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {allChecklists?.filter(c => c.status === "submitted").length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Completed checklists
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">95%</div>
              <p className="text-xs text-muted-foreground">
                Last 30 days
              </p>
            </CardContent>
          </Card>
        </div>

        <DailyChecklistForm initialData={todaysChecklist} />
      </main>
    </div>
  );
}
