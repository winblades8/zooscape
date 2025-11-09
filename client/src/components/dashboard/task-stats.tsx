import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, AlertCircle } from "lucide-react";

type Boolish = boolean | null | undefined;
type AnimalFlags = {
  feedEaten?: Boolish;
  waterDrunk?: Boolish;
  stoolPassed?: Boolish;
  urinated?: Boolish;
  childBorn?: Boolish;
  femaleInHeat?: Boolish;
  animalDied?: Boolish;
  animalSick?: Boolish;
  strangeBehavior?: Boolish;
};

type DailyChecklist = {
  status?: "draft" | "submitted" | string;
  updatedAt?: string | Date;
  animalTasks?: Record<string, AnimalFlags>;
  feedEaten?: Boolish;
  waterDrunk?: Boolish;
  stoolPassed?: Boolish;
  urinated?: Boolish;
  childBorn?: Boolish;
  femaleInHeat?: Boolish;
  animalDied?: Boolish;
  animalSick?: Boolish;
  strangeBehavior?: Boolish;
};

export default function TaskStats() {
  const animalFromUrl =
    typeof window !== "undefined"
      ? (new URLSearchParams(window.location.search).get("animal") || "").toLowerCase()
      : "";

  const url = animalFromUrl
    ? `/api/daily-checklists/today?animal=${animalFromUrl}`
    : `/api/daily-checklists/today`;

  const { data: todaysChecklist } = useQuery<DailyChecklist | null>({
    queryKey: [url],
  });

  const source: AnimalFlags = React.useMemo(() => {
    if (!todaysChecklist) return {};
    const scoped = todaysChecklist.animalTasks?.[animalFromUrl];
    if (scoped) return scoped;
    return {
      feedEaten: todaysChecklist.feedEaten,
      waterDrunk: todaysChecklist.waterDrunk,
      stoolPassed: todaysChecklist.stoolPassed,
      urinated: todaysChecklist.urinated,
      childBorn: todaysChecklist.childBorn,
      femaleInHeat: todaysChecklist.femaleInHeat,
      animalDied: todaysChecklist.animalDied,
      animalSick: todaysChecklist.animalSick,
      strangeBehavior: todaysChecklist.strangeBehavior,
    };
  }, [todaysChecklist, animalFromUrl]);

  const status = todaysChecklist?.status;
  const lastUpdated =
    todaysChecklist?.updatedAt ? new Date(todaysChecklist.updatedAt).toLocaleTimeString() : "";

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {/* First card: no counts or percent */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Task Status</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {/* Show a subtle timestamp only; no 9/9, no % */}
          <p className="text-xs text-muted-foreground">
            {lastUpdated ? `Last updated ${lastUpdated}` : "No updates today"}
          </p>
        </CardContent>
      </Card>

      {/* Status summary (kept) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Status</CardTitle>
          {status === "submitted" ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <Clock className="h-4 w-4 text-amber-600" />
          )}
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {status === "submitted" ? "Completed" : "In Progress"}
          </div>
          <p className="text-xs text-muted-foreground">
            {lastUpdated ? `Last updated ${lastUpdated}` : "Not started yet"}
          </p>
        </CardContent>
      </Card>

      {/* Attention card (kept) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Attention Required</CardTitle>
          <AlertCircle className="h-4 w-4 text-amber-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {source.animalSick === true || source.strangeBehavior === true ? "Yes" : "No"}
          </div>
          <p className="text-xs text-muted-foreground">
            {source.animalSick === true
              ? "Sick animals reported"
              : source.strangeBehavior === true
              ? "Strange behavior noted"
              : "No issues reported"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}