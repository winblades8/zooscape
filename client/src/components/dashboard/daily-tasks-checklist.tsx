
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

const LIONS = [
  { id: "lion-001", label: "Lion #001", emoji: "🦁" },
  { id: "lion-002", label: "Lion #002", emoji: "🦁" },
  { id: "lion-003", label: "Lion #003", emoji: "🦁" },
];

export default function DailyTasksChecklist() {
  const [, setLocation] = useLocation();

  const openChecklist = (id: string) => {
    setLocation(`/daily-checklist?animal=${id}`);
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2"> Daily Checklist</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {LIONS.map((lion) => (
          <div key={lion.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-center space-x-3 mb-3">
              <span className="text-3xl">{lion.emoji}</span>
              <div>
                <h4 className="font-semibold text-lg">{lion.label}</h4>
                <p className="text-xs text-black-500">Daily monitoring</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="lg"
              className="w-full text-xs hover:bg-blue-50 hover:border-blue-300"
              onClick={() => openChecklist(lion.id)}
            >
              Open Checklist
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
}