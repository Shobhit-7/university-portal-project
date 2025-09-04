import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertEnrollmentSchema, type Course, type Enrollment } from "@shared/schema";
import { Book, Users, Calendar, Search, Plus, CheckCircle } from "lucide-react";

export default function Courses() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");

  // Get all available courses
  const { data: allCourses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ["/api/courses"],
  });

  // Get student enrollments
  const { data: enrollments = [], isLoading: enrollmentsLoading } = useQuery({
    queryKey: ["/api/students", profile?.id, "enrollments"],
    enabled: !!profile?.id,
  });

  // Enroll in course mutation
  const enrollMutation = useMutation({
    mutationFn: async (courseId: string) => {
      const data = insertEnrollmentSchema.parse({
        studentId: profile?.id,
        courseId,
      });
      return await apiRequest("POST", "/api/enrollments", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Successfully enrolled in course",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students", profile?.id, "enrollments"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to enroll in course",
        variant: "destructive",
      });
    },
  });

  const handleEnroll = (courseId: string) => {
    enrollMutation.mutate(courseId);
  };

  const isEnrolled = (courseId: string) => {
    return enrollments?.some((enrollment: Enrollment) => enrollment.courseId === courseId);
  };

  const getEnrollmentInfo = (courseId: string) => {
    return enrollments?.find((enrollment: Enrollment) => enrollment.courseId === courseId);
  };

  const filteredCourses = allCourses?.filter((course: Course) =>
    course.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!user || user.role !== "student") {
    return <div>Access denied. This page is only available to students.</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="page-courses">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Course Registration</h2>
        <p className="text-muted-foreground">Browse available courses and manage your enrollments.</p>
      </div>

      {/* Enrolled Courses Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span>My Enrolled Courses</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {enrollmentsLoading ? (
            <div className="text-center py-4">Loading enrollments...</div>
          ) : !enrollments || enrollments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No courses enrolled yet. Browse available courses below to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {enrollments.map((enrollment: Enrollment) => {
                const course = allCourses?.find((c: Course) => c.id === enrollment.courseId);
                if (!course) return null;
                
                return (
                  <div key={enrollment.id} className="p-4 border border-border rounded-lg" data-testid={`enrolled-course-${course.id}`}>
                    <div className="flex items-start justify-between mb-2">
                      <Badge className="bg-primary/10 text-primary">{course.courseCode}</Badge>
                      <Badge className="bg-green-100 text-green-700">Enrolled</Badge>
                    </div>
                    <h4 className="font-medium text-foreground mb-1" data-testid={`text-course-${course.id}-name`}>
                      {course.courseName}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {course.credits} Credits • {course.department}
                    </p>
                    {enrollment.grade && (
                      <div className="mt-2">
                        <Badge variant="outline">Grade: {enrollment.grade}</Badge>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Course Search and Browse */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Book className="w-5 h-5" />
            <span>Available Courses</span>
          </CardTitle>
          <div className="flex items-center space-x-2 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search courses by name, code, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-courses"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {coursesLoading ? (
            <div className="text-center py-4">Loading courses...</div>
          ) : !filteredCourses || filteredCourses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm ? "No courses found matching your search." : "No courses available."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course: Course) => {
                const enrolled = isEnrolled(course.id);
                const enrollmentInfo = getEnrollmentInfo(course.id);
                
                return (
                  <div key={course.id} className="p-6 border border-border rounded-lg hover:shadow-md transition-shadow" data-testid={`course-${course.id}`}>
                    <div className="flex items-start justify-between mb-3">
                      <Badge className="bg-primary/10 text-primary">{course.courseCode}</Badge>
                      <div className="flex items-center text-muted-foreground text-sm">
                        <Users className="w-4 h-4 mr-1" />
                        <span>{course.credits} Credits</span>
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-foreground mb-2" data-testid={`text-course-${course.id}-title`}>
                      {course.courseName}
                    </h3>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Book className="w-4 h-4 mr-2" />
                        <span>{course.department}</span>
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span>Semester {course.semester}</span>
                      </div>
                    </div>

                    {enrolled ? (
                      <div className="space-y-2">
                        <Badge className="w-full justify-center bg-green-100 text-green-700">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Enrolled
                        </Badge>
                        {enrollmentInfo?.grade && (
                          <Badge variant="outline" className="w-full justify-center">
                            Current Grade: {enrollmentInfo.grade}
                          </Badge>
                        )}
                      </div>
                    ) : (
                      <Button
                        onClick={() => handleEnroll(course.id)}
                        disabled={enrollMutation.isPending}
                        className="w-full"
                        data-testid={`button-enroll-${course.id}`}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {enrollMutation.isPending ? "Enrolling..." : "Enroll"}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Registration Info */}
      <Card>
        <CardHeader>
          <CardTitle>Registration Guidelines</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Registration Rules</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Maximum 6 courses per semester</p>
                <p>• Minimum 18 credits required</p>
                <p>• Prerequisites must be completed</p>
                <p>• Registration deadline: Last Friday of month</p>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Important Dates</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Course registration opens: 1st week</p>
                <p>• Add/Drop period: First 2 weeks</p>
                <p>• Final registration: End of 2nd week</p>
                <p>• No changes after: 3rd week</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
