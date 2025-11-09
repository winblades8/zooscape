import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import Header from "@/components/layout/header";
import DailyChecklistForm from "@/components/forms/daily-checklist-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import TaskCompletionSummary from "@/components/forms/task-completion-summary";
import { CheckCircle, AlertCircle } from "lucide-react";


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

function MinimalTaskStatus({
  checklist,
  animal,
}: {
  checklist: any;
  animal: string;
}) {
  const scoped: AnimalFlags =
    (checklist?.animalTasks && checklist.animalTasks[animal]) || {
      feedEaten: checklist?.feedEaten,
      waterDrunk: checklist?.waterDrunk,
      stoolPassed: checklist?.stoolPassed,
      urinated: checklist?.urinated,
      childBorn: checklist?.childBorn,
      femaleInHeat: checklist?.femaleInHeat,
      animalDied: checklist?.animalDied,
      animalSick: checklist?.animalSick,
      strangeBehavior: checklist?.strangeBehavior,
    };

  const items = [
    { key: "feedEaten", label: "Feed Eaten" },
    { key: "waterDrunk", label: "Water Drunk" },
    { key: "stoolPassed", label: "Stool Passed" },
    { key: "urinated", label: "Urinated" },
    { key: "childBorn", label: "Child Birth" },
    { key: "femaleInHeat", label: "Female in Heat" },
    { key: "animalDied", label: "Animal Death" },
    { key: "animalSick", label: "Animal Sick" },
    { key: "strangeBehavior", label: "Strange Behavior" },
  ] as const;

  const lastUpdated = checklist?.updatedAt
    ? new Date(checklist.updatedAt).toLocaleTimeString()
    : "";

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Task Status</CardTitle>
        {/* Completion counts and percent intentionally removed */}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {items.map((it) => {
            const val = (scoped as any)?.[it.key] === true;
            return (
              <div key={it.key} className="flex items-center space-x-2">
                {val ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                )}
                <span className="text-sm">{it.label}</span>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground mt-4">
          {lastUpdated ? `Last updated: ${lastUpdated}` : "No updates today"}
        </p>
      </CardContent>
    </Card>
  );
}

export default function DailyChecklist() {
  // Get animal from URL (?animal=lion)
  const search = useSearch();
  const params = new URLSearchParams(search);
  const animalParam = params.get("animal") || "";
  const animal = animalParam.toLowerCase();

  // Build URL for today's checklist (per-animal)
  const url = animal
    ? `/api/daily-checklists/today?animal=${animal}`
    : `/api/daily-checklists/today`;

  // Fetch today's checklist (used for lock + display + form initial data)
  const { data: todaysChecklist } = useQuery({
    queryKey: [url, animal],
    queryFn: async () => {
      const response = await fetch(url);
      if (!response.ok) return null;
      return response.json();
    },
    // auto-unlock without manual refresh
    refetchInterval: 30000, // 30s
  });

  // 10-minute lock after a submitted checklist
  const updatedAtMs = todaysChecklist?.updatedAt
    ? new Date(todaysChecklist.updatedAt as any).getTime()
    : 0;
  const TEN_MINUTES = 10 * 60 * 1000;
  const isLocked =
    todaysChecklist?.status === "submitted" &&
    updatedAtMs > 0 &&
    Date.now() - updatedAtMs < TEN_MINUTES;

  if (isLocked) {
    const unlockAt = new Date(updatedAtMs + TEN_MINUTES).toLocaleTimeString();
    return (
      <div className="pt-20 lg:pt-0">
        <Header
          title={`${
            animal ? animal.charAt(0).toUpperCase() + animal.slice(1) : "Animal"
          } Daily Checklist`}
          subtitle="Animal Care and Monitoring Tasks"
        />
        <main className="px-4 sm:px-6 lg:px-8 py-8">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Checklist submitted</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                The latest checklist was submitted. Editing is locked for 10
                minutes after submission. You can edit again after {unlockAt}.
              </p>
            </CardContent>
          </Card>

          {/* Read-only view without completion/percent */}
          {todaysChecklist && (
            <MinimalTaskStatus checklist={todaysChecklist} animal={animal} />
          )}

          {/* Optional: show any notes/instructions that were saved */}
          {todaysChecklist?.dutyInstructions ? (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Duty Instructions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">
                  {todaysChecklist.dutyInstructions}
                </p>
              </CardContent>
            </Card>
          ) : null}
        </main>
      </div>
    );
  }

  // Normal editable view (Submit visible)
  return (
    <div className="pt-20 lg:pt-0">
      <Header
        title={`${
          animal ? animal.charAt(0).toUpperCase() + animal.slice(1) : "Animal"
        } Daily Checklist`}
        subtitle="Animal Care and Monitoring Tasks"
      />
      <main className="px-4 sm:px-6 lg:px-8 py-8">
        {/* status card without completion/percent */}
        {todaysChecklist && (
          <MinimalTaskStatus checklist={todaysChecklist} animal={animal} />
        )}

        <DailyChecklistForm
          initialData={todaysChecklist}
          animal={animal || undefined}
          key={`form-${animal}-${todaysChecklist?.id || "new"}`}
        />
      </main>
    </div>
  );
}