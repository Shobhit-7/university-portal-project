import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { type Course } from "@shared/schema";
import { TrendingUp, Users, Save, FileText, BarChart3 } from "lucide-react";

const gradeOptions = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D", "F"];

// Mock student data
const mockStudents = [
  { id: '1', name: 'John Doe', studentId: 'CS2021001', attendance: 92, currentGrade: 'A' },
  { id: '2', name: 'Alice Smith', studentId: 'CS2021002', attendance: 88, currentGrade: 'B+' },
  { id: '3', name: 'Mike Johnson', studentId: 'CS2021003', attendance: 95, currentGrade: 'A-' },
  { id: '4', name: 'Sarah Wilson', studentId: 'CS2021004', attendance: 85, currentGrade: 'B' },
  { id: '5', name: 'David Brown', studentId: 'CS2021005', attendance: 78, currentGrade: 'C+' },
  { id: '6', name: 'Emma Davis', studentId: 'CS2021006', attendance: 91, currentGrade: 'A-' },
];

export default function GradeManagement() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [gradeUpdates, setGradeUpdates] = useState<Record<string, string>>({});
  const [attendanceUpdates, setAttendanceUpdates] = useState<Record<string, number>>({});

  // Get faculty courses
  const { data: courses, isLoading: coursesLoading } = useQuery({
    queryKey: ["/api/faculty", profile?.id, "courses"],
    enabled: !!profile?.id,
  });

  // Update grades mutation (mock for now)
  const updateGradesMutation = useMutation({
    mutationFn: async (updates: any) => {
      // In real app, this would update enrollment records
      await new Promise(resolve => setTimeout(resolve, 1000));
      return updates;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Grades updated successfully",
      });
      setGradeUpdates({});
      setAttendanceUpdates({});
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update grades",
        variant: "destructive",
      });
    },
  });

  const handleGradeChange = (studentId: string, grade: string) => {
    setGradeUpdates(prev => ({ ...prev, [studentId]: grade }));
  };

  const handleAttendanceChange = (studentId: string, attendance: number) => {
    setAttendanceUpdates(prev => ({ ...prev, [studentId]: attendance }));
  };

  const handleSaveChanges = () => {
    if (!selectedCourse) {
      toast({
        title: "Error",
        description: "Please select a course",
        variant: "destructive",
      });
      return;
    }

    updateGradesMutation.mutate({
      courseId: selectedCourse,
      gradeUpdates,
      attendanceUpdates,
    });
  };

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'bg-green-100 text-green-700';
    if (grade.startsWith('B')) return 'bg-blue-100 text-blue-700';
    if (grade.startsWith('C')) return 'bg-yellow-100 text-yellow-700';
    if (grade === 'D') return 'bg-orange-100 text-orange-700';
    if (grade === 'F') return 'bg-red-100 text-red-700';
    return 'bg-gray-100 text-gray-700';
  };

  const getGradeDistribution = () => {
    const distribution = gradeOptions.reduce((acc, grade) => {
      acc[grade] = mockStudents.filter(s => {
        const currentGrade = gradeUpdates[s.id] || s.currentGrade;
        return currentGrade === grade;
      }).length;
      return acc;
    }, {} as Record<string, number>);
    
    return distribution;
  };

  if (!user || user.role !== "faculty") {
    return <div>Access denied. This page is only available to faculty.</div>;
  }

  if (coursesLoading) {
    return <div className="p-6 text-center">Loading courses...</div>;
  }

  const selectedCourseData = courses?.find((c: Course) => c.id === selectedCourse);
  const gradeDistribution = getGradeDistribution();
  const hasChanges = Object.keys(gradeUpdates).length > 0 || Object.keys(attendanceUpdates).length > 0;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="page-grade-management">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Grade Management</h2>
        <p className="text-muted-foreground">Update student grades and track academic performance.</p>
      </div>

      {/* Course Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5" />
            <span>Select Course</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Course</Label>
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger data-testid="select-course">
                  <SelectValue placeholder="Select a course to manage grades" />
                </SelectTrigger>
                <SelectContent>
                  {courses?.map((course: Course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.courseCode} - {course.courseName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedCourseData && (
              <div className="space-y-2">
                <Label>Course Information</Label>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="font-medium">{selectedCourseData.courseName}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedCourseData.credits} Credits • Semester {selectedCourseData.semester}
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedCourse && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Student Grades Table */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="w-5 h-5" />
                    <span>Student Grades</span>
                  </CardTitle>
                  {hasChanges && (
                    <Button
                      onClick={handleSaveChanges}
                      disabled={updateGradesMutation.isPending}
                      data-testid="button-save-changes"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {updateGradesMutation.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockStudents.map((student) => {
                    const currentGrade = gradeUpdates[student.id] || student.currentGrade;
                    const currentAttendance = attendanceUpdates[student.id] ?? student.attendance;
                    
                    return (
                      <div key={student.id} className="p-4 border border-border rounded-lg" data-testid={`student-${student.id}`}>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                          <div>
                            <p className="font-medium text-foreground" data-testid={`text-student-${student.id}-name`}>
                              {student.name}
                            </p>
                            <p className="text-sm text-muted-foreground">{student.studentId}</p>
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-xs">Grade</Label>
                            <Select
                              value={currentGrade}
                              onValueChange={(value) => handleGradeChange(student.id, value)}
                            >
                              <SelectTrigger className="h-8" data-testid={`select-grade-${student.id}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {gradeOptions.map((grade) => (
                                  <SelectItem key={grade} value={grade}>
                                    {grade}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="space-y-2">
                            <Label className="text-xs">Attendance (%)</Label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={currentAttendance}
                              onChange={(e) => handleAttendanceChange(student.id, parseInt(e.target.value) || 0)}
                              className="h-8"
                              data-testid={`input-attendance-${student.id}`}
                            />
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Badge className={getGradeColor(currentGrade)}>
                              {currentGrade}
                            </Badge>
                            {currentAttendance < 75 && (
                              <Badge variant="destructive" className="text-xs">
                                Low Attendance
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Grade Distribution & Analytics */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="w-5 h-5" />
                  <span>Grade Distribution</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {gradeOptions.map((grade) => {
                    const count = gradeDistribution[grade];
                    const percentage = (count / mockStudents.length) * 100;
                    
                    return (
                      <div key={grade} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge className={getGradeColor(grade)} variant="outline">
                            {grade}
                          </Badge>
                          <span className="text-sm">{count} students</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-muted rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full" 
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-muted-foreground w-8">
                            {percentage.toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5" />
                  <span>Class Statistics</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center p-3 border border-border rounded-lg">
                    <p className="text-2xl font-bold text-primary">{mockStudents.length}</p>
                    <p className="text-sm text-muted-foreground">Total Students</p>
                  </div>
                  
                  <div className="text-center p-3 border border-border rounded-lg">
                    <p className="text-2xl font-bold text-green-600">
                      {Math.round(mockStudents.reduce((acc, s) => acc + (attendanceUpdates[s.id] ?? s.attendance), 0) / mockStudents.length)}%
                    </p>
                    <p className="text-sm text-muted-foreground">Avg. Attendance</p>
                  </div>
                  
                  <div className="text-center p-3 border border-border rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">
                      {mockStudents.filter(s => {
                        const grade = gradeUpdates[s.id] || s.currentGrade;
                        return grade.startsWith('A') || grade.startsWith('B');
                      }).length}
                    </p>
                    <p className="text-sm text-muted-foreground">A/B Grades</p>
                  </div>
                  
                  <div className="text-center p-3 border border-border rounded-lg">
                    <p className="text-2xl font-bold text-orange-600">
                      {mockStudents.filter(s => (attendanceUpdates[s.id] ?? s.attendance) < 75).length}
                    </p>
                    <p className="text-sm text-muted-foreground">At Risk Students</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {!courses || courses.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <TrendingUp className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No Courses Assigned</h3>
            <p className="text-muted-foreground">
              You don't have any courses assigned yet. Contact the academic office for course assignments.
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
