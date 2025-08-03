import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ANIMALS = ["Lion", "Tiger", "Giraffe"];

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
  const [animalTasks, setAnimalTasks] = useState<Record<string, Record<string, boolean>>>({});
  const [activeAnimal, setActiveAnimal] = useState("Lion");

  // Fetch today's beat inspection
  const { data: inspection, isLoading } = useQuery({
    queryKey: ["/api/beat-inspections/today"],
  });

  // Update tasks when data changes
  useEffect(() => {
    if (inspection) {
      // Use animalTasks field if available, otherwise initialize empty
      const allAnimalTasks: Record<string, Record<string, boolean>> = {};
      
      if (inspection.animalTasks) {
        // Load from animalTasks JSON field
        const savedTasks = inspection.animalTasks as Record<string, Record<string, boolean>>;
        ANIMALS.forEach(animal => {
          allAnimalTasks[animal] = savedTasks[animal] || {};
        });
      } else {
        // Initialize empty tasks for all animals
        ANIMALS.forEach(animal => {
          const taskData: Record<string, boolean> = {};
          BEAT_INSPECTION_TASKS.forEach(task => {
            taskData[task.id] = false;
          });
          allAnimalTasks[animal] = taskData;
        });
      }
      
      setAnimalTasks(allAnimalTasks);
    }
  }, [inspection]);

  // Save inspection mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      const dataToSend = {
        animalTasks: animalTasks,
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

  const totalCount = BEAT_INSPECTION_TASKS.length * ANIMALS.length;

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
          <Shield className="h-5 w-5 text-zoo-secondary" />
          Beat Inspection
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
                  {getCompletedCount(animal)}/{BEAT_INSPECTION_TASKS.length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          
          {ANIMALS.map((animal) => (
            <TabsContent key={animal} value={animal} className="space-y-4">
              <div className="space-y-4">
                {BEAT_INSPECTION_TASKS.map((task) => (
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