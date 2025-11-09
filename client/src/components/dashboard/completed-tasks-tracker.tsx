import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, X, AlertCircle } from "lucide-react";

export default function CompletedTasksTracker() {
  // Fetch today's checklist data
  const { data: checklist } = useQuery({
    queryKey: ["/api/daily-checklists/today"],
  });

  // Define our main task fields to display
  const mainTasks = [
    { id: 'feedEaten', label: 'Animals Eaten Feed'},
    { id: 'waterDrunk', label: 'Animals Drunk Water'},
    { id: 'stoolPassed', label: 'Stool Passed'},
    { id: 'urinated', label: 'Animals Urinated' },
    { id: 'childBorn', label: 'Child Birth' },
    { id: 'femaleInHeat', label: 'Female in Heat'},
    { id: 'animalDied', label: 'Animal Death'},
    { id: 'animalSick', label: 'Animal Sickness'},
    { id: 'strangeBehavior', label: 'Strange Behavior'}
  ];

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="text-xl">Tasks Completed Today</CardTitle>
      </CardHeader>
      <CardContent>
        {!checklist && (
          <div className="text-center p-4 text-gray-500">
            No tasks completed yet today
          </div>
        )}
        
        {checklist && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {mainTasks.map(task => {
              // Get the status based on boolean value
              const isCompleted = checklist[task.id] !== null && checklist[task.id] !== undefined;
              const value = checklist[task.id];
              
              return (
                <div 
                  key={task.id}
                  className={`flex items-center p-3 rounded-lg border ${
                    isCompleted 
                      ? value === true 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-amber-50 border-amber-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <span className="text-2xl mr-3">{task.icon}</span>
                  <div className="flex-1">
                    <h4 className="font-medium">{task.label}</h4>
                    <div className="flex items-center text-sm">
                      {isCompleted ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-1 text-green-600" />
                          <span>
                            {value === true ? 'Yes' : 'No'} 
                            {checklist[`${task.id}Details`] && ' (Has notes)'}
                          </span>
                        </>
                      ) : (
                        <span className="text-gray-500">Not checked</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {checklist && (
          <div className="mt-4 text-right">
            <span className="text-sm text-gray-500">
              Last updated: {new Date(checklist.updatedAt).toLocaleString()}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}