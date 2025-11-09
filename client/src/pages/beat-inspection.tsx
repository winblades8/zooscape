import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import Header from "@/components/layout/header";
import BeatInspectionForm from "@/components/forms/beat-inspection-form";
import BeatInspectionSummary from "../components/forms/beat-inspection-summary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function BeatInspectionPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const animalParam = params.get("animal") || "";
  const animal = animalParam.toLowerCase();

  const url = animal
    ? `/api/beat-inspections/today?animal=${animal}`
    : `/api/beat-inspections/today`;

  const { data: todaysInspection } = useQuery({
    queryKey: [url, animal],
    queryFn: async () => {
      const res = await fetch(url);
      if (!res.ok) return null;
      return res.json();
    },
    refetchInterval: 30000,
  });
  const inspection =
    todaysInspection && animal
      ? (String(todaysInspection.animal || "").toLowerCase() === animal ? todaysInspection : null)
      : todaysInspection;

  const updatedAtMs = inspection?.updatedAt
    ? new Date(inspection.updatedAt as any).getTime()
    : 0;
  const TEN_MINUTES = 10 * 60 * 1000;
  const isLocked =
    inspection?.status === "submitted" &&
    updatedAtMs > 0 &&
    Date.now() - updatedAtMs < TEN_MINUTES;

  if (isLocked) {
    const unlockAt = new Date(updatedAtMs + TEN_MINUTES).toLocaleTimeString();
    return (
      <div className="pt-20 lg:pt-0">
        <Header
          title={`${animal ? animal.charAt(0).toUpperCase() + animal.slice(1) : "Animal"} Beat Inspection`}
          subtitle="Beat In‑charge Check List"
        />
        <main className="px-4 sm:px-6 lg:px-8 py-8">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Inspection submitted</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Editing is locked for 10 minutes after submission. You can edit again after {unlockAt}.
              </p>
            </CardContent>
          </Card>

          {inspection && <BeatInspectionSummary inspection={inspection} />}
        </main>
      </div>
    );
  }

  return (
    <div className="pt-20 lg:pt-0">
      <Header
        title={`${animal ? animal.charAt(0).toUpperCase() + animal.slice(1) : "Animal"} Beat Inspection`}
        subtitle="Beat In‑charge Check List"
      />
      <main className="px-4 sm:px-6 lg:px-8 py-8">
        {inspection && <BeatInspectionSummary inspection={inspection} />}

        <BeatInspectionForm
          initialData={inspection}
          animal={animal || undefined}
          key={`beat-${animal}-${inspection?.id || "new"}`}
        />
      </main>
    </div>
  );
}