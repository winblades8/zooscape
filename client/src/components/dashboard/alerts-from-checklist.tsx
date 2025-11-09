import React from "react";

type Checklist = Partial<Record<
  | "animalSick"
  | "animalDied"
  | "strangeBehavior"
  | "femaleInHeat"
  | "childBorn"
  | "urinated"
  | "stoolPassed"
  | "waterDrunk"
  | "feedEaten",
  boolean
>>;

export default function AlertsFromChecklist() {
  const [last, setLast] = React.useState<Checklist | null>(null);

  // Load once
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("lastDailyChecklist");
      setLast(raw ? JSON.parse(raw) : null);
    } catch {
      setLast(null);
    }
  }, []);

  // Update when localStorage changes
  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "lastDailyChecklist") {
        try {
          setLast(e.newValue ? JSON.parse(e.newValue) : null);
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Intercept POST to daily-checklists to update alerts snapshot
  React.useEffect(() => {
    const origFetch = window.fetch;
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      try {
        const url = typeof input === "string" ? input : (input as URL).toString?.() || "";
        const method = (init?.method || "GET").toUpperCase();

        if (method === "POST" && url.includes("/api/daily-checklists")) {
          let body: any = undefined;

          // Parse JSON body if provided as a string
          if (init?.body && typeof init.body === "string") {
            try {
              body = JSON.parse(init.body);
            } catch {}
          }

          if (body && typeof body === "object") {
            const normalizeBool = (v: any) =>
              v === true || v === "true" || v === 1 || v === "1";

            const snapshot: Checklist = {
              feedEaten: normalizeBool(body.feedEaten ?? body?.animalTasks?.feedEaten),
              waterDrunk: normalizeBool(body.waterDrunk ?? body?.animalTasks?.waterDrunk),
              stoolPassed: normalizeBool(body.stoolPassed ?? body?.animalTasks?.stoolPassed),
              urinated: normalizeBool(body.urinated ?? body?.animalTasks?.urinated),
              childBorn: normalizeBool(body.childBorn ?? body?.animalTasks?.childBorn),
              femaleInHeat: normalizeBool(body.femaleInHeat ?? body?.animalTasks?.femaleInHeat),
              animalDied: normalizeBool(body.animalDied ?? body?.animalTasks?.animalDied),
              animalSick: normalizeBool(body.animalSick ?? body?.animalTasks?.animalSick),
              strangeBehavior: normalizeBool(body.strangeBehavior ?? body?.animalTasks?.strangeBehavior),
            };

            localStorage.setItem("lastDailyChecklist", JSON.stringify(snapshot));
            localStorage.setItem("lastDailyChecklist:updatedAt", new Date().toLocaleTimeString());
            setLast(snapshot);
          }
        }
      } catch {
        // Never block the original request
      }

      return origFetch(input as any, init as any);
    };

    return () => {
      window.fetch = origFetch;
    };
  }, []);

  const alerts: string[] = [];
  if (last?.animalSick) alerts.push("Animal Sickness reported");
  if (last?.animalDied) alerts.push("Animal Death reported");
  if (last?.strangeBehavior) alerts.push("Strange Behavior observed");
  if (last?.femaleInHeat) alerts.push("Female in Heat");

  const updatedAt = localStorage.getItem("lastDailyChecklist:updatedAt");

  return (
    <div className="rounded-lg border p-4 space-y-2">
      <div className="text-lg font-semibold">Alerts</div>
      {alerts.length === 0 ? (
        <div className="text-gray-500">No alerts</div>
      ) : (
        <ul className="list-disc pl-5">
          {alerts.map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
      )}
      <div className="text-xs text-gray-500">
        {updatedAt ? `Last updated: ${updatedAt}` : "No recent checklist"}
      </div>
    </div>
  );
}