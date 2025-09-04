import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { type Course, type Enrollment } from "@shared/schema";
import { Presentation, Users, Calendar, BookOpen, ClipboardList, TrendingUp } from "lucide-react";

export default function MyCourses() {
  const { user, profile } = useAuth();

  // Get faculty courses
  const { data: courses, isLoading: coursesLoading } = useQuery({
    queryKey: ["/api/faculty", profile?.id, "courses"],
    enabled: !!profile?.id,
  });

  // Mock enrollments data for each course
  const mockEnrollments = courses?.map((course: Course) => ({
    courseId: course.id,
    students: [
      { id: '1', name: 'John Doe', grade: 'A', attendance: 92 },
      { id: '2', name: 'Alice Smith', grade: 'B+', attendance: 88 },
      { id: '3', name: 'Mike Johnson', grade: 'A-', attendance: 95 },
      { id: '4', name: 'Sarah Wilson', grade: 'B', attendance: 85 },
    ]
  }));

  if (!user || user.role !== "faculty") {
    return <div>Access denied. This page is only available to faculty.</div>;
  }

  if (coursesLoading) {
    return <div className="p-6 text-center">Loading courses...</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="page-my-courses">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">My Courses</h2>
        <p className="text-muted-foreground">Manage your assigned courses, students, and academic activities.</p>
      </div>

      {!courses || courses.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Presentation className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No Courses Assigned</h3>
            <p className="text-muted-foreground">
              You don't have any courses assigned yet. Contact the academic office for course assignments.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Course Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course: Course) => {
              const enrollmentData = mockEnrollments?.find(e => e.courseId === course.id);
              const studentCount = enrollmentData?.students.length || 0;
              const avgAttendance = enrollmentData?.students.reduce((acc, s) => acc + s.attendance, 0) / studentCount || 0;
              
              return (
                <Card key={course.id} className="hover:shadow-md transition-shadow" data-testid={`course-${course.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <Badge className="bg-primary/10 text-primary">{course.courseCode}</Badge>
                      <Badge variant="outline">{course.credits} Credits</Badge>
                    </div>
                    <CardTitle className="text-lg" data-testid={`text-course-${course.id}-name`}>
                      {course.courseName}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <BookOpen className="w-4 h-4 mr-2" />
                        <span>{course.department}</span>
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span>Semester {course.semester}</span>
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Users className="w-4 h-4 mr-2" />
                        <span>{studentCount} Students</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-border">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="font-medium">Avg. Attendance</span>
                        <span className="font-semibold">{avgAttendance.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${avgAttendance}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Link href="/grade-management" className="flex-1">
                        <Button variant="outline" size="sm" className="w-full" data-testid={`button-manage-${course.id}`}>
                          <ClipboardList className="w-4 h-4 mr-1" />
                          Manage
                        </Button>
                      </Link>
                      <Link href="/grade-management" className="flex-1">
                        <Button size="sm" className="w-full" data-testid={`button-gradebook-${course.id}`}>
                          <TrendingUp className="w-4 h-4 mr-1" />
                          Grades
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Detailed Course Management */}
          <Card>
            <CardHeader>
              <CardTitle>Course Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue={courses[0]?.id} className="w-full">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
                  {courses.slice(0, 4).map((course: Course) => (
                    <TabsTrigger key={course.id} value={course.id} className="text-xs">
                      {course.courseCode}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {courses.map((course: Course) => {
                  const enrollmentData = mockEnrollments?.find(e => e.courseId === course.id);
                  
                  return (
                    <TabsContent key={course.id} value={course.id} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Student List */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base">Enrolled Students</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              {enrollmentData?.students.map((student) => (
                                <div key={student.id} className="flex items-center justify-between p-3 border border-border rounded-lg" data-testid={`student-${student.id}`}>
                                  <div>
                                    <p className="font-medium text-foreground">{student.name}</p>
                                    <p className="text-sm text-muted-foreground">Attendance: {student.attendance}%</p>
                                  </div>
                                  <Badge variant="outline">{student.grade}</Badge>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>

                        {/* Course Actions */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base">Quick Actions</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-1 gap-3">
                              <Link href="/attendance-records">
                                <Button variant="outline" className="w-full justify-start" data-testid={`button-attendance-${course.id}`}>
                                  <Calendar className="w-4 h-4 mr-2" />
                                  Mark Attendance
                                </Button>
                              </Link>
                              
                              <Link href="/grade-management">
                                <Button variant="outline" className="w-full justify-start" data-testid={`button-grades-${course.id}`}>
                                  <TrendingUp className="w-4 h-4 mr-2" />
                                  Update Grades
                                </Button>
                              </Link>
                              
                              <Link href="/assignments">
                                <Button variant="outline" className="w-full justify-start" data-testid={`button-assignments-${course.id}`}>
                                  <ClipboardList className="w-4 h-4 mr-2" />
                                  Manage Assignments
                                </Button>
                              </Link>
                              
                              <Link href="/student-roster">
                                <Button variant="outline" className="w-full justify-start" data-testid={`button-roster-${course.id}`}>
                                  <Users className="w-4 h-4 mr-2" />
                                  View Full Roster
                                </Button>
                              </Link>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Course Statistics */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Course Statistics</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center p-4 border border-border rounded-lg">
                              <p className="text-2xl font-bold text-primary">{enrollmentData?.students.length || 0}</p>
                              <p className="text-sm text-muted-foreground">Total Students</p>
                            </div>
                            
                            <div className="text-center p-4 border border-border rounded-lg">
                              <p className="text-2xl font-bold text-green-600">
                                {enrollmentData?.students.filter(s => s.attendance >= 85).length || 0}
                              </p>
                              <p className="text-sm text-muted-foreground">Good Attendance</p>
                            </div>
                            
                            <div className="text-center p-4 border border-border rounded-lg">
                              <p className="text-2xl font-bold text-blue-600">
                                {enrollmentData?.students.filter(s => s.grade.includes('A')).length || 0}
                              </p>
                              <p className="text-sm text-muted-foreground">A Grades</p>
                            </div>
                            
                            <div className="text-center p-4 border border-border rounded-lg">
                              <p className="text-2xl font-bold text-orange-600">3</p>
                              <p className="text-sm text-muted-foreground">Assignments</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  );
                })}
              </Tabs>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
