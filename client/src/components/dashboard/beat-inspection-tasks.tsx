import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Shield, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const BEAT_INSPECTION_TASKS = [
  { id: "checkedList", label: "Have you checked the completed list of zoo keepers?" },
  { id: "houseCleaned", label: "Has the house enclosure been cleaned thoroughly?" },
  { id: "wasteDisposal", label: "Are solid waste disposal protocols followed?" },
  { id: "footbathMaintained", label: "Is the footbath maintained?" },
  { id: "disinfectionFollowed", label: "Has the disinfection protocol been followed?" },
  { id: "pestControlFollowed", label: "Are rodent/insect control protocols being followed?" },
  { id: "machineryWorking", label: "The machinery/equipment of 7 houses is working properly" }
];

export default function BeatInspectionTasks() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tasks, setTasks] = useState<Record<string, boolean>>({});

  // Fetch today's beat inspection
  const { data: inspection, isLoading } = useQuery({
    queryKey: ["/api/beat-inspections/today"],
  });

  // Update tasks when data changes
  useEffect(() => {
    if (inspection) {
      const taskData: Record<string, boolean> = {};
      BEAT_INSPECTION_TASKS.forEach(task => {
        taskData[task.id] = (inspection as any)[task.id] || false;
      });
      setTasks(taskData);
    }
  }, [inspection]);

  // Save inspection mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      const dataToSend = {
        ...tasks,
        status: "submitted"
      };
      return await apiRequest("POST", "/api/beat-inspections", dataToSend);
    },
    onSuccess: () => {
      toast({
        title: "Inspection Saved",
        description: "Beat inspection has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/beat-inspections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: (error) => {
      toast({
        title: "Save Failed",
        description: error instanceof Error ? error.message : "Failed to save inspection",
        variant: "destructive",
      });
    }
  });

  const handleTaskChange = (taskId: string, checked: boolean) => {
    setTasks(prev => ({
      ...prev,
      [taskId]: checked
    }));
  };

  const completedCount = Object.values(tasks).filter(Boolean).length;
  const totalCount = BEAT_INSPECTION_TASKS.length;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Beat Inspection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-zoo-secondary" />
          Beat Inspection
          <span className="ml-auto text-sm font-normal text-muted-foreground">
            {completedCount}/{totalCount} completed
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {BEAT_INSPECTION_TASKS.map((task) => (
            <div key={task.id} className="flex items-start space-x-3">
              <Checkbox
                id={task.id}
                checked={tasks[task.id] || false}
                onCheckedChange={(checked) => 
                  handleTaskChange(task.id, checked as boolean)
                }
              />
              <label 
                htmlFor={task.id}
                className="text-sm leading-5 cursor-pointer select-none"
              >
                {task.label}
              </label>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t">
          <Button 
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="w-full"
            variant="secondary"
          >
            <Save className="h-4 w-4 mr-2" />
            {saveMutation.isPending ? "Saving..." : "Save Beat Inspection"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}