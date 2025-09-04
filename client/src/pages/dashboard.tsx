import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { StatsCard } from "@/components/dashboard/stats-card";
import { RecentActivities } from "@/components/dashboard/recent-activities";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, CalendarCheck, ClipboardList, Bed, Users, Book, Clock, AlertTriangle, FileText, ChartLine } from "lucide-react";

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [, navigate] = useLocation();

  if (!user) {
    navigate("/login");
    return null;
  }

  const renderStudentDashboard = () => (
    <div className="fade-in" data-testid="dashboard-student">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Student Dashboard</h2>
        <p className="text-muted-foreground">
          Welcome back, {user.fullName.split(' ')[0]}! Here's what's happening with your academics and hostel services.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Current CGPA"
          value="8.75"
          icon={<Trophy className="w-6 h-6" />}
          color="green"
        />
        <StatsCard
          title="Attendance"
          value="85%"
          icon={<CalendarCheck className="w-6 h-6" />}
          color="blue"
        />
        <StatsCard
          title="Pending Tasks"
          value="3"
          icon={<ClipboardList className="w-6 h-6" />}
          color="orange"
        />
        <StatsCard
          title="Hostel Room"
          value="A-205"
          icon={<Bed className="w-6 h-6" />}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <RecentActivities />
        <QuickActions />
      </div>

      {/* Upcoming Deadlines */}
      <div className="mt-8">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">
              Upcoming Deadlines
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <div className="py-4 flex items-center justify-between" data-testid="deadline-1">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Database Systems - Project Report</p>
                  <p className="text-sm text-muted-foreground">CS301 • Due in 2 days</p>
                </div>
              </div>
              <Badge variant="destructive">Urgent</Badge>
            </div>

            <div className="py-4 flex items-center justify-between" data-testid="deadline-2">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Web Development - Assignment 4</p>
                  <p className="text-sm text-muted-foreground">CS205 • Due in 5 days</p>
                </div>
              </div>
              <Badge className="bg-yellow-100 text-yellow-700">Soon</Badge>
            </div>

            <div className="py-4 flex items-center justify-between" data-testid="deadline-3">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <ChartLine className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Statistics - Midterm Exam</p>
                  <p className="text-sm text-muted-foreground">MATH201 • Due in 1 week</p>
                </div>
              </div>
              <Badge className="bg-green-100 text-green-700">Upcoming</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderFacultyDashboard = () => (
    <div className="fade-in" data-testid="dashboard-faculty">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Faculty Dashboard</h2>
        <p className="text-muted-foreground">
          Manage your courses, track student progress, and handle academic workflows.
        </p>
      </div>

      {/* Faculty Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Students"
          value="142"
          icon={<Users className="w-6 h-6" />}
          color="blue"
        />
        <StatsCard
          title="Active Courses"
          value="4"
          icon={<Book className="w-6 h-6" />}
          color="green"
        />
        <StatsCard
          title="Pending Grades"
          value="23"
          icon={<ClipboardList className="w-6 h-6" />}
          color="orange"
        />
        <StatsCard
          title="Avg. Attendance"
          value="87%"
          icon={<ChartLine className="w-6 h-6" />}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <QuickActions />
        <RecentActivities />
      </div>
    </div>
  );

  const renderAdminDashboard = () => (
    <div className="fade-in" data-testid="dashboard-admin">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h2>
        <p className="text-muted-foreground">
          Manage university operations, student services, and system administration.
        </p>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Students"
          value="2,847"
          icon={<Users className="w-6 h-6" />}
          color="blue"
        />
        <StatsCard
          title="Pending Requests"
          value="47"
          icon={<Clock className="w-6 h-6" />}
          color="orange"
        />
        <StatsCard
          title="Hostel Occupancy"
          value="94%"
          icon={<Bed className="w-6 h-6" />}
          color="green"
        />
        <StatsCard
          title="Active Complaints"
          value="12"
          icon={<AlertTriangle className="w-6 h-6" />}
          color="red"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <QuickActions />
        
        {/* System Analytics */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">
              System Analytics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-foreground">Server Usage</span>
                <span className="text-sm text-muted-foreground">68%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '68%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-foreground">Database Storage</span>
                <span className="text-sm text-muted-foreground">45%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '45%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-foreground">Active Users</span>
                <span className="text-sm text-muted-foreground">1,247</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-purple-500 h-2 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <h4 className="font-medium text-foreground mb-3">Recent System Events</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-muted-foreground">Database backup completed</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-muted-foreground">New user registrations: 23</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="text-muted-foreground">System maintenance scheduled</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderDashboard = () => {
    switch (user.role) {
      case "student":
        return renderStudentDashboard();
      case "faculty":
        return renderFacultyDashboard();
      case "admin":
        return renderAdminDashboard();
      default:
        return <div>Unknown role</div>;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto" data-testid="page-dashboard">
      {renderDashboard()}
    </div>
  );
}
