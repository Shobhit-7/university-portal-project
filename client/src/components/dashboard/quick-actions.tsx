import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { 
  CalendarPlus, 
  Download, 
  ArrowRightLeft, 
  AlertCircle,
  Presentation,
  Users,
  UserPlus,
  FileText
} from "lucide-react";

const studentActions = [
  { path: "/leave-application", icon: CalendarPlus, label: "Apply Leave" },
  { path: "/grades", icon: Download, label: "Download Transcript" },
  { path: "/room-transfer", icon: ArrowRightLeft, label: "Room Transfer" },
  { path: "/complaints", icon: AlertCircle, label: "Report Issue" },
];

const facultyActions = [
  { path: "/my-courses", icon: Presentation, label: "Manage Courses" },
  { path: "/grade-management", icon: Users, label: "Grade Students" },
  { path: "/assignments", icon: FileText, label: "Create Assignment" },
  { path: "/attendance-records", icon: CalendarPlus, label: "Mark Attendance" },
];

const adminActions = [
  { path: "/user-management", icon: UserPlus, label: "Add User" },
  { path: "/document-requests", icon: FileText, label: "Process Requests" },
  { path: "/hostel-management", icon: ArrowRightLeft, label: "Manage Hostels" },
  { path: "/analytics", icon: AlertCircle, label: "View Reports" },
];

export function QuickActions() {
  const { user } = useAuth();

  if (!user) return null;

  const getActions = () => {
    switch (user.role) {
      case "student":
        return studentActions;
      case "faculty":
        return facultyActions;
      case "admin":
        return adminActions;
      default:
        return [];
    }
  };

  const actions = getActions();

  return (
    <Card className="shadow-sm" data-testid="card-quick-actions">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-foreground">
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {actions.map((action) => {
            const Icon = action.icon;
            
            return (
              <Link key={action.path} href={action.path}>
                <Button
                  variant="outline"
                  className="w-full h-auto p-4 flex flex-col items-center space-y-2 hover:bg-muted transition-colors"
                  data-testid={`button-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon className="w-6 h-6 text-primary" />
                  <span className="text-sm font-medium text-foreground">
                    {action.label}
                  </span>
                </Button>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
