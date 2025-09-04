import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Calendar, Utensils } from "lucide-react";

const activities = [
  {
    id: 1,
    type: "success",
    title: "Assignment submitted",
    description: "Data Structures - Assignment 3",
    time: "2 hours ago",
    icon: Check,
    color: "bg-green-100 text-green-600"
  },
  {
    id: 2,
    type: "info",
    title: "Leave application approved",
    description: "Weekend leave for Dec 15-17",
    time: "1 day ago",
    icon: Calendar,
    color: "bg-blue-100 text-blue-600"
  },
  {
    id: 3,
    type: "info",
    title: "Mess subscription updated",
    description: "Changed to Vegetarian plan",
    time: "3 days ago",
    icon: Utensils,
    color: "bg-purple-100 text-purple-600"
  }
];

export function RecentActivities() {
  return (
    <Card className="shadow-sm" data-testid="card-recent-activities">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-foreground">
          Recent Activities
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.map((activity) => {
          const Icon = activity.icon;
          
          return (
            <div key={activity.id} className="flex items-start space-x-3" data-testid={`activity-${activity.id}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${activity.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground" data-testid={`text-activity-${activity.id}-title`}>
                  {activity.title}
                </p>
                <p className="text-xs text-muted-foreground" data-testid={`text-activity-${activity.id}-description`}>
                  {activity.description}
                </p>
                <p className="text-xs text-muted-foreground" data-testid={`text-activity-${activity.id}-time`}>
                  {activity.time}
                </p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
