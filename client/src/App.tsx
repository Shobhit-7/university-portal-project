import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { Layout } from "@/components/layout/layout";

// Auth pages
import Login from "@/pages/login";

// Dashboard
import Dashboard from "@/pages/dashboard";

// Student pages
import LeaveApplication from "@/pages/student/leave-application";
import MessSubscription from "@/pages/student/mess-subscription";
import RoomTransfer from "@/pages/student/room-transfer";
import Complaints from "@/pages/student/complaints";
import Courses from "@/pages/student/courses";
import Assignments from "@/pages/student/assignments";

// Faculty pages
import MyCourses from "@/pages/faculty/my-courses";
import GradeManagement from "@/pages/faculty/grade-management";

// Admin pages
import UserManagement from "@/pages/admin/user-management";
import AdminRequests from "@/pages/admin/requests";

// 404 page
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      {/* Auth routes */}
      <Route path="/login" component={Login} />
      
      {/* Dashboard */}
      <Route path="/" component={Dashboard} />
      <Route path="/dashboard" component={Dashboard} />
      
      {/* Student routes */}
      <Route path="/leave-application" component={LeaveApplication} />
      <Route path="/mess-subscription" component={MessSubscription} />
      <Route path="/room-transfer" component={RoomTransfer} />
      <Route path="/complaints" component={Complaints} />
      <Route path="/courses" component={Courses} />
      <Route path="/assignments" component={Assignments} />
      <Route path="/grades" component={Courses} />
      <Route path="/attendance" component={Courses} />
      
      {/* Faculty routes */}
      <Route path="/my-courses" component={MyCourses} />
      <Route path="/grade-management" component={GradeManagement} />
      <Route path="/student-roster" component={MyCourses} />
      <Route path="/attendance-records" component={GradeManagement} />
      
      {/* Admin routes */}
      <Route path="/user-management" component={UserManagement} />
      <Route path="/document-requests" component={AdminRequests} />
      <Route path="/hostel-management" component={AdminRequests} />
      <Route path="/analytics" component={AdminRequests} />
      <Route path="/settings" component={AdminRequests} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Layout>
            <Toaster />
            <Router />
          </Layout>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
