import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { CheckCircle, Circle, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const DAILY_TASKS = [
  { id: "feedEaten", label: "Have animals eaten entire feed?" },
  { id: "waterDrunk", label: "Have animals drunk water?" },
  { id: "stoolPassed", label: "Have all animals passed stool?" },
  { id: "urinated", label: "Have animals urinated?" },
  { id: "childBorn", label: "Has a child been born?" },
  { id: "femaleInHeat", label: "Is the female in heat?" },
  { id: "animalDied", label: "Has any animal died?" },
  { id: "animalSick", label: "Is the animal sick, injured or lethargic?" },
  { id: "strangeBehavior", label: "Is the animal behaving strangely?" }
];

export default function DailyTasksChecklist() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tasks, setTasks] = useState<Record<string, boolean>>({});

  // Fetch today's checklist
  const { data: checklist, isLoading } = useQuery({
    queryKey: ["/api/daily-checklists/today"],
  });

  // Update tasks when data changes
  useEffect(() => {
    if (checklist) {
      const taskData: Record<string, boolean> = {};
      DAILY_TASKS.forEach(task => {
        taskData[task.id] = (checklist as any)[task.id] || false;
      });
      setTasks(taskData);
    }
  }, [checklist]);

  // Save checklist mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      const dataToSend = {
        ...tasks,
        status: "submitted"
      };
      return await apiRequest("POST", "/api/daily-checklists", dataToSend);
    },
    onSuccess: () => {
      toast({
        title: "Tasks Saved",
        description: "Daily checklist has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/daily-checklists"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: (error) => {
      toast({
        title: "Save Failed",
        description: error instanceof Error ? error.message : "Failed to save checklist",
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
  const totalCount = DAILY_TASKS.length;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Circle className="h-5 w-5" />
            Daily Checklist
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[...Array(9)].map((_, i) => (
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
          <CheckCircle className="h-5 w-5 text-zoo-primary" />
          Daily Checklist
          <span className="ml-auto text-sm font-normal text-muted-foreground">
            {completedCount}/{totalCount} completed
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {DAILY_TASKS.map((task) => (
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
          >
            <Save className="h-4 w-4 mr-2" />
            {saveMutation.isPending ? "Saving..." : "Save Daily Checklist"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}