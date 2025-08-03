import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import BeatInspectionForm from "@/components/forms/beat-inspection-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, Shield } from "lucide-react";

export default function BeatInspection() {
  const { data: todaysInspection } = useQuery({
    queryKey: ["/api/beat-inspections/today"],
  });

  const { data: allInspections } = useQuery({
    queryKey: ["/api/beat-inspections"],
  });

  return (
    <div className="pt-20 lg:pt-0">
      <Header 
        title="Beat In-charge Inspection"
        subtitle="Enclosure Safety and Protocol Verification"
      />
      
      <main className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Status</CardTitle>
              {todaysInspection?.status === "submitted" ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <Clock className="h-4 w-4 text-yellow-600" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {todaysInspection?.status === "submitted" ? "Completed" : "Pending"}
              </div>
              <p className="text-xs text-muted-foreground">
                {todaysInspection ? 
                  `Last updated ${new Date(todaysInspection.updatedAt).toLocaleTimeString()}` :
                  "Not started yet"
                }
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Week</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {allInspections?.filter(i => i.status === "submitted").length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Completed inspections
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Safety Score</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">98%</div>
              <p className="text-xs text-muted-foreground">
                Last 30 days
              </p>
            </CardContent>
          </Card>
        </div>

        <BeatInspectionForm initialData={todaysInspection} />
      </main>
    </div>
  );
}
