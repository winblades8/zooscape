import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, AlertCircle } from "lucide-react";

type Inspection = {
  updatedAt?: string | Date;
  checkedList?: boolean | null;
  houseCleaned?: boolean | null;
  wasteDisposal?: boolean | null;
  footbathMaintained?: boolean | null;
  disinfectionFollowed?: boolean | null;
  pestControlFollowed?: boolean | null;
  machineryWorking?: boolean | null;
  beatRemarks?: string | null;
  officerRemarks?: string | null;
  vetRemarks?: string | null;
  directorRemarks?: string | null;
};

export default function BeatInspectionSummary({ inspection }: { inspection: Inspection }) {
  const items = [
    { key: "checkedList", label: "Checked list of zoo keepers" },
    { key: "houseCleaned", label: "House enclosure cleaned" },
    { key: "wasteDisposal", label: "Solid waste disposal protocols followed" },
    { key: "footbathMaintained", label: "Footbath maintained" },
    { key: "disinfectionFollowed", label: "Disinfection protocol followed" },
    { key: "pestControlFollowed", label: "Rodent/insect control protocols followed" },
    { key: "machineryWorking", label: "Machinery/equipment working properly" },
  ] as const;

  const lastUpdated = inspection?.updatedAt
    ? new Date(inspection.updatedAt).toLocaleTimeString()
    : "";

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Task Status</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((it) => {
            const val = (inspection as any)?.[it.key] === true;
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {inspection.beatRemarks ? (
            <div>
              <div className="text-sm font-medium mb-1">Remarks - Beat in charge</div>
              <p className="text-sm whitespace-pre-wrap">{inspection.beatRemarks}</p>
            </div>
          ) : null}
          {inspection.officerRemarks ? (
            <div>
              <div className="text-sm font-medium mb-1">Remarks - Biologist/Block/Range Officer</div>
              <p className="text-sm whitespace-pre-wrap">{inspection.officerRemarks}</p>
            </div>
          ) : null}
          {inspection.vetRemarks ? (
            <div>
              <div className="text-sm font-medium mb-1">Remarks - Veterinary Officer</div>
              <p className="text-sm whitespace-pre-wrap">{inspection.vetRemarks}</p>
            </div>
          ) : null}
          {inspection.directorRemarks ? (
            <div>
              <div className="text-sm font-medium mb-1">Remarks - Deputy Director</div>
              <p className="text-sm whitespace-pre-wrap">{inspection.directorRemarks}</p>
            </div>
          ) : null}
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          {lastUpdated ? `Last updated: ${lastUpdated}` : "No updates today"}
        </p>
      </CardContent>
    </Card>
  );
}