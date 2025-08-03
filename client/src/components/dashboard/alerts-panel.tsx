import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock, Info, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

export default function AlertsPanel() {
  const queryClient = useQueryClient();
  const { data: alerts = [] } = useQuery({
    queryKey: ["/api/alerts"],
  });

  const markAsRead = useMutation({
    mutationFn: async (alertId: string) => {
      await apiRequest("PUT", `/api/alerts/${alertId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
  });

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "error":
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case "warning":
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  const getAlertBg = (type: string) => {
    switch (type) {
      case "error":
        return "bg-red-50 border-red-200";
      case "warning":
        return "bg-yellow-50 border-yellow-200";
      default:
        return "bg-blue-50 border-blue-200";
    }
  };

  const getAlertTextColor = (type: string) => {
    switch (type) {
      case "error":
        return "text-red-900";
      case "warning":
        return "text-yellow-900";
      default:
        return "text-blue-900";
    }
  };

  const getAlertDescColor = (type: string) => {
    switch (type) {
      case "error":
        return "text-red-700";
      case "warning":
        return "text-yellow-700";
      default:
        return "text-blue-700";
    }
  };

  const unreadAlerts = alerts.filter(alert => !alert.isRead);

  return (
    <Card className="shadow-sm border border-gray-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900">
          Alerts & Notifications
          {unreadAlerts.length > 0 && (
            <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              {unreadAlerts.length}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {alerts.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">No alerts</p>
          ) : (
            alerts.map((alert) => (
              <div 
                key={alert.id} 
                className={cn(
                  "flex items-start space-x-3 p-3 rounded-lg border relative",
                  getAlertBg(alert.type),
                  alert.isRead && "opacity-60"
                )}
              >
                <div className="flex-shrink-0">
                  {getAlertIcon(alert.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm font-medium", getAlertTextColor(alert.type))}>
                    {alert.title}
                  </p>
                  <p className={cn("text-sm", getAlertDescColor(alert.type))}>
                    {alert.description}
                  </p>
                </div>
                {!alert.isRead && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 absolute top-2 right-2"
                    onClick={() => markAsRead.mutate(alert.id)}
                    disabled={markAsRead.isPending}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
