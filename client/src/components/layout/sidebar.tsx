import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Book, 
  GraduationCap, 
  CalendarCheck, 
  ClipboardList,
  Calendar,
  Utensils,
  ArrowRightLeft,
  AlertTriangle,
  Presentation,
  Users,
  ChartLine,
  UserCog,
  FileText,
  Bed,
  BarChart3,
  Settings
} from "lucide-react";

const studentNavItems = [
  { section: "Academic", items: [
    { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/courses", icon: Book, label: "Course Registration" },
    { path: "/grades", icon: GraduationCap, label: "Grades & Transcripts" },
    { path: "/attendance", icon: CalendarCheck, label: "Attendance" },
    { path: "/assignments", icon: ClipboardList, label: "Assignments" },
  ]},
  { section: "Hostel Services", items: [
    { path: "/leave-application", icon: Calendar, label: "Leave Applications" },
    { path: "/mess-subscription", icon: Utensils, label: "Mess Subscription" },
    { path: "/room-transfer", icon: ArrowRightLeft, label: "Room Transfer" },
    { path: "/complaints", icon: AlertTriangle, label: "Complaints" },
  ]}
];

const facultyNavItems = [
  { section: "Teaching", items: [
    { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/my-courses", icon: Presentation, label: "My Courses" },
    { path: "/student-roster", icon: Users, label: "Student Roster" },
    { path: "/grade-management", icon: ChartLine, label: "Grade Management" },
    { path: "/attendance-records", icon: CalendarCheck, label: "Attendance Records" },
    { path: "/assignments", icon: ClipboardList, label: "Assignments" },
  ]}
];

const adminNavItems = [
  { section: "Management", items: [
    { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/user-management", icon: UserCog, label: "User Management" },
    { path: "/document-requests", icon: FileText, label: "Document Requests" },
    { path: "/hostel-management", icon: Bed, label: "Hostel Management" },
    { path: "/analytics", icon: BarChart3, label: "Analytics & Reports" },
    { path: "/settings", icon: Settings, label: "System Settings" },
  ]}
];

export function Sidebar() {
  const { user } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const getNavItems = () => {
    switch (user.role) {
      case "student":
        return studentNavItems;
      case "faculty":
        return facultyNavItems;
      case "admin":
        return adminNavItems;
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="w-64 bg-card border-r border-border shadow-sm" data-testid="sidebar">
      <div className="p-4">
        <nav className="space-y-2">
          {navItems.map((section) => (
            <div key={section.section}>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                {section.section}
              </div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}
