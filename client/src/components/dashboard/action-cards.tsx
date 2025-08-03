import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ClipboardList, Search } from "lucide-react";

interface ActionCardsProps {
  checklistProgress: number;
  inspectionCompleted: number;
  inspectionRemaining: number;
}

export default function ActionCards({ 
  checklistProgress, 
  inspectionCompleted, 
  inspectionRemaining 
}: ActionCardsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Daily Checklist Card */}
      <Card className="shadow-sm border border-gray-200 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Daily Checklist</h3>
            <Badge variant={checklistProgress === 100 ? "default" : "secondary"}>
              {checklistProgress === 100 ? "Complete" : "In Progress"}
            </Badge>
          </div>
          <p className="text-gray-600 text-sm mb-6">
            Complete your daily animal care and monitoring tasks
          </p>
          
          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Progress</span>
              <span>{checklistProgress}%</span>
            </div>
            <Progress value={checklistProgress} className="h-2" />
          </div>
          
          <Link href="/daily-checklist">
            <Button className="w-full bg-zoo-primary hover:bg-zoo-primary/90">
              <ClipboardList className="w-4 h-4 mr-2" />
              Continue Checklist
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Beat Inspection Card */}
      <Card className="shadow-sm border border-gray-200 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Beat Inspection</h3>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              Available
            </Badge>
          </div>
          <p className="text-gray-600 text-sm mb-6">
            Inspect and verify enclosure conditions and protocols
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center">
              <p className="text-2xl font-semibold text-gray-900">{inspectionCompleted}</p>
              <p className="text-xs text-gray-500">Completed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-semibold text-gray-900">{inspectionRemaining}</p>
              <p className="text-xs text-gray-500">Remaining</p>
            </div>
          </div>
          
          <Link href="/beat-inspection">
            <Button className="w-full bg-zoo-secondary hover:bg-zoo-secondary/90">
              <Search className="w-4 h-4 mr-2" />
              Start Inspection
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
