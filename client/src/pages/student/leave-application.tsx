import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertLeaveApplicationSchema, type LeaveApplication } from "@shared/schema";
import { Calendar, Clock, CheckCircle, XCircle } from "lucide-react";

export default function LeaveApplication() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  // Get student leave applications
  const { data: leaveApplications = [], isLoading } = useQuery({
    queryKey: ["/api/students", profile?.id, "leave-applications"],
    enabled: !!profile?.id,
  });

  // Create leave application mutation
  const createLeaveApplicationMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/leave-applications", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Leave application submitted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students", profile?.id, "leave-applications"] });
      setStartDate("");
      setEndDate("");
      setReason("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit leave application",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!profile?.id) {
      toast({
        title: "Error",
        description: "Student profile not found",
        variant: "destructive",
      });
      return;
    }

    try {
      const data = insertLeaveApplicationSchema.parse({
        studentId: profile.id,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        reason,
      });

      createLeaveApplicationMutation.mutate(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Please fill all fields correctly",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-100 text-green-700"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  if (!user || user.role !== "student") {
    return <div>Access denied. This page is only available to students.</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="page-leave-application">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Leave Applications</h2>
        <p className="text-muted-foreground">Apply for hostel leave and track your application status.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* New Application Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>Apply for Leave</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                    data-testid="input-start-date"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                    data-testid="input-end-date"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reason">Reason for Leave</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Please provide a detailed reason for your leave application..."
                  required
                  data-testid="input-reason"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={createLeaveApplicationMutation.isPending}
                data-testid="button-submit-application"
              >
                {createLeaveApplicationMutation.isPending ? "Submitting..." : "Submit Application"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Application History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Application History</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-4">Loading applications...</div>
            ) : !leaveApplications || leaveApplications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No leave applications found. Submit your first application using the form.
              </div>
            ) : (
              <div className="space-y-4">
                {leaveApplications.map((application: LeaveApplication) => (
                  <div key={application.id} className="p-4 border border-border rounded-lg" data-testid={`application-${application.id}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-medium text-foreground" data-testid={`text-application-${application.id}-dates`}>
                          {new Date(application.startDate).toLocaleDateString()} - {new Date(application.endDate).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`text-application-${application.id}-applied`}>
                          Applied on {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                      {getStatusBadge(application.status)}
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2" data-testid={`text-application-${application.id}-reason`}>
                      <strong>Reason:</strong> {application.reason}
                    </p>
                    
                    {application.adminComment && (
                      <p className="text-sm text-muted-foreground" data-testid={`text-application-${application.id}-comment`}>
                        <strong>Admin Comment:</strong> {application.adminComment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
