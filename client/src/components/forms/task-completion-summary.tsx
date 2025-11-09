
import { CheckCircle, AlertCircle, Circle, Clock } from "lucide-react";
import React from "react";
import { useAuth } from "@/hooks/use-auth"; 

interface TaskCompletionSummaryProps {
  checklist: any;
}

export default function TaskCompletionSummary({ checklist }: TaskCompletionSummaryProps) {
  if (!checklist) return null;

  const { user } = useAuth(); // add

  const tasks = [
    { id: "feedEaten", label: "Feed Eaten" },
    { id: "waterDrunk", label: "Water Drunk" },
    { id: "stoolPassed", label: "Stool Passed" },
    { id: "urinated", label: "Urinated" },
    { id: "childBorn", label: "Child Birth" },
    { id: "femaleInHeat", label: "Female in Heat" },
    { id: "animalDied", label: "Animal Death" },
    { id: "animalSick", label: "Animal Sick" },
    { id: "strangeBehavior", label: "Strange Behavior" },
  ];

  const completedTasks = tasks.filter(
    (task) => checklist[task.id] === true || checklist[task.id] === false
  ).length;

  // Keeper name: localStorage first, then auth user, then fallback
  const fromLocal =
    (typeof window !== "undefined" && localStorage.getItem("daily:keeperName")) || "";
  const fromAuth =
    `${(user as any)?.firstName ?? ""} ${(user as any)?.lastName ?? ""}`.trim() ||
    (typeof window !== "undefined" && localStorage.getItem("auth:name")) ||
    "";
  const keeperName = fromLocal || fromAuth; // final value

  return (
    <div className="bg-slate-50 border rounded-lg p-4 mb-8">
      <h3 className="text-lg font-medium mb-3">Task Status</h3>

      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <span>Completion: {completedTasks}/{tasks.length} tasks</span>
          <span>{Math.round((completedTasks / tasks.length) * 100)}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full"
            style={{ width: `${(completedTasks / tasks.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {tasks.map((task) => {
          const value = checklist[task.id];
          const isCompleted = value !== null && value !== undefined;

          return (
            <div key={task.id} className="flex items-center gap-1">
              <span className="w-5 h-5 flex-shrink-0">
                {isCompleted ? (
                  value === true ? (
                    <CheckCircle className="text-green-600 w-5 h-5" />
                  ) : (
                    <AlertCircle className="text-amber-600 w-5 h-5" />
                  )
                ) : (
                  <Circle className="text-gray-300 w-5 h-5" />
                )}
              </span>
              <span className="text-sm truncate">{task.label}</span>
            </div>
          );
        })}
      </div>

      {/* <div className="mt-3 text-sm text-gray-700">
        Keeper Name: <span className="font-semibold">{keeperName || "-"}</span>
      </div> */}
        <div className="mt-3 text-sm text-gray-700">
  Keeper Name:{" "}
  <span className="font-semibold">
    {(typeof window !== "undefined" && (localStorage.getItem("daily:keeperName") || "")) || "-"}
  </span>
</div>
      <div className="text-xs text-gray-500 mt-1">
        Last updated: {new Date(checklist.updatedAt).toLocaleTimeString()}
      </div>
    </div>
  );
}