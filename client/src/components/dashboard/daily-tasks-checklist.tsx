import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, Circle, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ANIMALS = ["Lion", "Tiger", "Giraffe"];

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
  const [animalTasks, setAnimalTasks] = useState<Record<string, Record<string, boolean>>>({});
  const [activeAnimal, setActiveAnimal] = useState("Lion");

  // Fetch today's checklist
  const { data: checklist, isLoading } = useQuery({
    queryKey: ["/api/daily-checklists/today"],
  });

  // Update tasks when data changes
  useEffect(() => {
    if (checklist) {
      // Use animalTasks field if available, otherwise initialize empty
      const allAnimalTasks: Record<string, Record<string, boolean>> = {};
      
      if (checklist.animalTasks) {
        // Load from animalTasks JSON field
        const savedTasks = checklist.animalTasks as Record<string, Record<string, boolean>>;
        ANIMALS.forEach(animal => {
          allAnimalTasks[animal] = savedTasks[animal] || {};
        });
      } else {
        // Initialize empty tasks for all animals
        ANIMALS.forEach(animal => {
          const taskData: Record<string, boolean> = {};
          DAILY_TASKS.forEach(task => {
            taskData[task.id] = false;
          });
          allAnimalTasks[animal] = taskData;
        });
      }
      
      setAnimalTasks(allAnimalTasks);
    }
  }, [checklist]);

  // Save checklist mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      const dataToSend = {
        animalTasks: animalTasks,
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

  const handleTaskChange = (animal: string, taskId: string, checked: boolean) => {
    setAnimalTasks(prev => ({
      ...prev,
      [animal]: {
        ...prev[animal],
        [taskId]: checked
      }
    }));
  };

  const getCompletedCount = (animal: string) => {
    const tasks = animalTasks[animal] || {};
    return Object.values(tasks).filter(Boolean).length;
  };

  const getTotalCompletedCount = () => {
    return ANIMALS.reduce((total, animal) => total + getCompletedCount(animal), 0);
  };

  const totalCount = DAILY_TASKS.length * ANIMALS.length;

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
              <div key={i} className="h-5 bg-gray-200 rounded"></div>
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
            {getTotalCompletedCount()}/{totalCount} completed
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={activeAnimal} onValueChange={setActiveAnimal} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            {ANIMALS.map((animal) => (
              <TabsTrigger key={animal} value={animal} className="text-sm font-medium">
                {animal}
                <span className="ml-2 text-xs bg-muted px-1.5 py-0.5 rounded-full">
                  {getCompletedCount(animal)}/{DAILY_TASKS.length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          
          {ANIMALS.map((animal) => (
            <TabsContent key={animal} value={animal} className="space-y-4">
              <div className="space-y-4">
                {DAILY_TASKS.map((task) => (
                  <div key={task.id} className="flex items-start space-x-3 p-2 rounded-lg hover:bg-muted/50">
                    <Checkbox
                      id={`${animal}-${task.id}`}
                      checked={animalTasks[animal]?.[task.id] || false}
                      onCheckedChange={(checked) => 
                        handleTaskChange(animal, task.id, checked as boolean)
                      }
                      className="mt-1"
                    />
                    <label 
                      htmlFor={`${animal}-${task.id}`}
                      className="text-base font-medium leading-6 cursor-pointer select-none flex-1"
                    >
                      {task.label}
                    </label>
                  </div>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>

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