import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertSubmissionSchema, type Assignment, type Submission, type Course, type Enrollment } from "@shared/schema";
import { ClipboardList, Calendar, FileText, Upload, Clock, CheckCircle, AlertCircle } from "lucide-react";

export default function Assignments() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);
  const [submissionContent, setSubmissionContent] = useState("");
  const [filePath, setFilePath] = useState("");

  // Get student enrollments to find enrolled courses
  const { data: enrollments } = useQuery({
    queryKey: ["/api/students", profile?.id, "enrollments"],
    enabled: !!profile?.id,
  });

  // Get all courses to match with enrollments
  const { data: allCourses } = useQuery({
    queryKey: ["/api/courses"],
  });

  // Get student submissions
  const { data: submissions, isLoading: submissionsLoading } = useQuery({
    queryKey: ["/api/students", profile?.id, "submissions"],
    enabled: !!profile?.id,
  });

  // Submit assignment mutation
  const submitAssignmentMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/submissions", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Assignment submitted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students", profile?.id, "submissions"] });
      setSelectedAssignment(null);
      setSubmissionContent("");
      setFilePath("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit assignment",
        variant: "destructive",
      });
    },
  });

  // Get assignments for enrolled courses
  const enrolledCourseIds = enrollments?.map((e: Enrollment) => e.courseId) || [];
  const enrolledCourses = allCourses?.filter((course: Course) => 
    enrolledCourseIds.includes(course.id)
  ) || [];

  // Mock assignments data (in real app, you'd fetch from API for each course)
  const mockAssignments: Assignment[] = enrolledCourses.flatMap((course: Course) => [
    {
      id: `${course.id}-1`,
      courseId: course.id,
      title: "Assignment 1",
      description: "Complete the first assignment for this course",
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      maxMarks: 100,
      createdAt: new Date(),
    },
    {
      id: `${course.id}-2`,
      courseId: course.id,
      title: "Project Report",
      description: "Submit your project report with documentation",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      maxMarks: 200,
      createdAt: new Date(),
    },
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!profile?.id || !selectedAssignment) {
      toast({
        title: "Error",
        description: "Please select an assignment",
        variant: "destructive",
      });
      return;
    }

    try {
      const data = insertSubmissionSchema.parse({
        assignmentId: selectedAssignment,
        studentId: profile.id,
        content: submissionContent,
        filePath: filePath || undefined,
      });

      submitAssignmentMutation.mutate(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive",
      });
    }
  };

  const isSubmitted = (assignmentId: string) => {
    return submissions?.some((submission: Submission) => submission.assignmentId === assignmentId);
  };

  const getSubmissionInfo = (assignmentId: string) => {
    return submissions?.find((submission: Submission) => submission.assignmentId === assignmentId);
  };

  const getDaysUntilDue = (dueDate: Date) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDueBadge = (dueDate: Date) => {
    const days = getDaysUntilDue(dueDate);
    if (days < 0) {
      return <Badge variant="destructive">Overdue</Badge>;
    } else if (days <= 2) {
      return <Badge className="bg-red-100 text-red-700">Due in {days} day{days !== 1 ? 's' : ''}</Badge>;
    } else if (days <= 7) {
      return <Badge className="bg-yellow-100 text-yellow-700">Due in {days} days</Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-700">Due in {days} days</Badge>;
    }
  };

  if (!user || user.role !== "student") {
    return <div>Access denied. This page is only available to students.</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="page-assignments">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Assignments</h2>
        <p className="text-muted-foreground">View and submit assignments for your enrolled courses.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assignments List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ClipboardList className="w-5 h-5" />
              <span>Available Assignments</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {enrolledCourses.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No enrolled courses found. Please enroll in courses first.
              </div>
            ) : (
              <div className="space-y-4">
                {mockAssignments.map((assignment) => {
                  const course = allCourses?.find((c: Course) => c.id === assignment.courseId);
                  const submitted = isSubmitted(assignment.id);
                  const submissionInfo = getSubmissionInfo(assignment.id);
                  
                  return (
                    <div key={assignment.id} className="p-4 border border-border rounded-lg" data-testid={`assignment-${assignment.id}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium text-foreground" data-testid={`text-assignment-${assignment.id}-title`}>
                            {assignment.title}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {course?.courseCode} - {course?.courseName}
                          </p>
                        </div>
                        <div className="flex flex-col space-y-1">
                          {getDueBadge(assignment.dueDate)}
                          {submitted && <Badge className="bg-green-100 text-green-700"><CheckCircle className="w-3 h-3 mr-1" />Submitted</Badge>}
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3">
                        {assignment.description}
                      </p>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-4 text-muted-foreground">
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            Due: {new Date(assignment.dueDate).toLocaleDateString()}
                          </span>
                          <span>Max: {assignment.maxMarks} marks</span>
                        </div>
                        
                        {!submitted ? (
                          <Button
                            size="sm"
                            onClick={() => setSelectedAssignment(assignment.id)}
                            disabled={getDaysUntilDue(assignment.dueDate) < 0}
                            data-testid={`button-submit-${assignment.id}`}
                          >
                            <Upload className="w-4 h-4 mr-1" />
                            Submit
                          </Button>
                        ) : (
                          <div className="text-right">
                            {submissionInfo?.marks ? (
                              <Badge variant="outline">Score: {submissionInfo.marks}/{assignment.maxMarks}</Badge>
                            ) : (
                              <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pending Review</Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submission Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Upload className="w-5 h-5" />
              <span>Submit Assignment</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedAssignment ? (
              <div className="text-center py-8 text-muted-foreground">
                Select an assignment from the list to submit your work.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="font-medium text-foreground">
                    Selected Assignment:
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {mockAssignments.find(a => a.id === selectedAssignment)?.title}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">Submission Content</Label>
                  <Textarea
                    id="content"
                    value={submissionContent}
                    onChange={(e) => setSubmissionContent(e.target.value)}
                    placeholder="Enter your assignment content, answers, or additional notes..."
                    className="min-h-[120px]"
                    required
                    data-testid="input-submission-content"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="filePath">File Path (Optional)</Label>
                  <Input
                    id="filePath"
                    value={filePath}
                    onChange={(e) => setFilePath(e.target.value)}
                    placeholder="e.g., /uploads/assignment1.pdf"
                    data-testid="input-file-path"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter the file path if you've uploaded files separately
                  </p>
                </div>

                <div className="flex space-x-2">
                  <Button
                    type="submit"
                    disabled={submitAssignmentMutation.isPending}
                    data-testid="button-submit-assignment"
                  >
                    {submitAssignmentMutation.isPending ? "Submitting..." : "Submit Assignment"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedAssignment(null)}
                    data-testid="button-cancel-submission"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Submission History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-5 h-5" />
            <span>Submission History</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {submissionsLoading ? (
            <div className="text-center py-4">Loading submissions...</div>
          ) : !submissions || submissions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No submissions found. Submit your first assignment above.
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.map((submission: Submission) => {
                const assignment = mockAssignments.find(a => a.id === submission.assignmentId);
                const course = allCourses?.find((c: Course) => c.id === assignment?.courseId);
                
                return (
                  <div key={submission.id} className="p-4 border border-border rounded-lg" data-testid={`submission-${submission.id}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-foreground">
                          {assignment?.title}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {course?.courseCode} • Submitted: {new Date(submission.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex flex-col space-y-1">
                        {submission.marks ? (
                          <Badge className="bg-green-100 text-green-700">
                            {submission.marks}/{assignment?.maxMarks}
                          </Badge>
                        ) : (
                          <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Under Review</Badge>
                        )}
                      </div>
                    </div>
                    
                    {submission.feedback && (
                      <div className="mt-2 p-2 bg-muted rounded border-l-4 border-primary">
                        <p className="text-sm font-medium text-foreground">Faculty Feedback:</p>
                        <p className="text-sm text-muted-foreground">
                          {submission.feedback}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
