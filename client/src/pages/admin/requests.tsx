import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { type LeaveApplication, type RoomTransferRequest, type DocumentRequest } from "@shared/schema";
import { 
  FileText, 
  Calendar, 
  ArrowRightLeft, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  User
} from "lucide-react";

export default function AdminRequests() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [adminComment, setAdminComment] = useState("");

  // Get pending requests
  const { data: leaveApplications = [], isLoading: leaveLoading } = useQuery({
    queryKey: ["/api/admin/leave-applications/pending"],
  });

  const { data: roomTransferRequests = [], isLoading: roomLoading } = useQuery({
    queryKey: ["/api/admin/room-transfer-requests/pending"],
  });

  const { data: documentRequests = [], isLoading: docLoading } = useQuery({
    queryKey: ["/api/admin/document-requests/pending"],
  });

  // Update request mutations
  const updateLeaveApplicationMutation = useMutation({
    mutationFn: async ({ id, status, comment }: { id: string; status: string; comment: string }) => {
      return await apiRequest("PATCH", `/api/leave-applications/${id}`, {
        status,
        adminComment: comment,
        reviewedAt: new Date(),
      });
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Leave application updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leave-applications/pending"] });
      setSelectedRequest(null);
      setAdminComment("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update leave application", variant: "destructive" });
    },
  });

  const updateRoomTransferMutation = useMutation({
    mutationFn: async ({ id, status, comment }: { id: string; status: string; comment: string }) => {
      return await apiRequest("PATCH", `/api/room-transfer-requests/${id}`, {
        status,
        adminComment: comment,
        reviewedAt: new Date(),
      });
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Room transfer request updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/room-transfer-requests/pending"] });
      setSelectedRequest(null);
      setAdminComment("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update room transfer request", variant: "destructive" });
    },
  });

  const updateDocumentRequestMutation = useMutation({
    mutationFn: async ({ id, status, comment }: { id: string; status: string; comment: string }) => {
      return await apiRequest("PATCH", `/api/document-requests/${id}`, {
        status,
        adminComment: comment,
        completedAt: status === 'approved' ? new Date() : undefined,
      });
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Document request updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/document-requests/pending"] });
      setSelectedRequest(null);
      setAdminComment("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update document request", variant: "destructive" });
    },
  });

  const handleApprove = () => {
    if (!selectedRequest) return;

    const { type, id } = selectedRequest;
    const requestData = { id, status: "approved", comment: adminComment };

    switch (type) {
      case "leave":
        updateLeaveApplicationMutation.mutate(requestData);
        break;
      case "room":
        updateRoomTransferMutation.mutate(requestData);
        break;
      case "document":
        updateDocumentRequestMutation.mutate(requestData);
        break;
    }
  };

  const handleReject = () => {
    if (!selectedRequest) return;

    const { type, id } = selectedRequest;
    const requestData = { id, status: "rejected", comment: adminComment };

    switch (type) {
      case "leave":
        updateLeaveApplicationMutation.mutate(requestData);
        break;
      case "room":
        updateRoomTransferMutation.mutate(requestData);
        break;
      case "document":
        updateDocumentRequestMutation.mutate(requestData);
        break;
    }
  };

  const getTotalPendingRequests = () => {
    return (leaveApplications?.length || 0) + 
           (roomTransferRequests?.length || 0) + 
           (documentRequests?.length || 0);
  };

  if (!user || user.role !== "admin") {
    return <div>Access denied. This page is only available to administrators.</div>;
  }

  const isUpdating = updateLeaveApplicationMutation.isPending || 
                   updateRoomTransferMutation.isPending || 
                   updateDocumentRequestMutation.isPending;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="page-admin-requests">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Request Management</h2>
        <p className="text-muted-foreground">Review and manage student requests and applications.</p>
      </div>

      {/* Request Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Pending</p>
                <p className="text-2xl font-bold text-foreground">{getTotalPendingRequests()}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Leave Applications</p>
                <p className="text-2xl font-bold text-foreground">{leaveApplications?.length || 0}</p>
              </div>
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Room Transfers</p>
                <p className="text-2xl font-bold text-foreground">{roomTransferRequests?.length || 0}</p>
              </div>
              <ArrowRightLeft className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Document Requests</p>
                <p className="text-2xl font-bold text-foreground">{documentRequests?.length || 0}</p>
              </div>
              <FileText className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Requests List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Pending Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="leave" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="leave">Leave Applications</TabsTrigger>
                  <TabsTrigger value="room">Room Transfers</TabsTrigger>
                  <TabsTrigger value="document">Documents</TabsTrigger>
                </TabsList>

                <TabsContent value="leave" className="space-y-4">
                  {leaveLoading ? (
                    <div className="text-center py-4">Loading leave applications...</div>
                  ) : !leaveApplications || leaveApplications.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No pending leave applications.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {leaveApplications.map((request: LeaveApplication) => (
                        <div
                          key={request.id}
                          className={`p-4 border border-border rounded-lg cursor-pointer transition-colors ${
                            selectedRequest?.id === request.id ? 'bg-primary/5 border-primary' : 'hover:bg-muted/50'
                          }`}
                          onClick={() => setSelectedRequest({ ...request, type: "leave" })}
                          data-testid={`leave-request-${request.id}`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium text-foreground">Student ID: {request.studentId}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}
                              </p>
                            </div>
                            <Badge variant="outline">
                              <Clock className="w-3 h-3 mr-1" />
                              Pending
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{request.reason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="room" className="space-y-4">
                  {roomLoading ? (
                    <div className="text-center py-4">Loading room transfer requests...</div>
                  ) : !roomTransferRequests || roomTransferRequests.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No pending room transfer requests.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {roomTransferRequests.map((request: RoomTransferRequest) => (
                        <div
                          key={request.id}
                          className={`p-4 border border-border rounded-lg cursor-pointer transition-colors ${
                            selectedRequest?.id === request.id ? 'bg-primary/5 border-primary' : 'hover:bg-muted/50'
                          }`}
                          onClick={() => setSelectedRequest({ ...request, type: "room" })}
                          data-testid={`room-request-${request.id}`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium text-foreground">Student ID: {request.studentId}</p>
                              <p className="text-sm text-muted-foreground flex items-center">
                                {request.currentRoom}
                                <ArrowRightLeft className="w-4 h-4 mx-2" />
                                {request.requestedRoom}
                              </p>
                            </div>
                            <Badge variant="outline">
                              <Clock className="w-3 h-3 mr-1" />
                              Pending
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{request.reason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="document" className="space-y-4">
                  {docLoading ? (
                    <div className="text-center py-4">Loading document requests...</div>
                  ) : !documentRequests || documentRequests.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No pending document requests.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {documentRequests.map((request: DocumentRequest) => (
                        <div
                          key={request.id}
                          className={`p-4 border border-border rounded-lg cursor-pointer transition-colors ${
                            selectedRequest?.id === request.id ? 'bg-primary/5 border-primary' : 'hover:bg-muted/50'
                          }`}
                          onClick={() => setSelectedRequest({ ...request, type: "document" })}
                          data-testid={`document-request-${request.id}`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium text-foreground">Student ID: {request.studentId}</p>
                              <p className="text-sm text-muted-foreground">{request.documentType}</p>
                            </div>
                            <Badge variant="outline">
                              <Clock className="w-3 h-3 mr-1" />
                              Pending
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">Purpose: {request.purpose}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Request Review Panel */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5" />
                <span>Review Request</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedRequest ? (
                <div className="text-center py-8 text-muted-foreground">
                  Select a request from the list to review and approve/reject.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-medium text-foreground mb-2">Request Details</h4>
                    
                    {selectedRequest.type === "leave" && (
                      <div className="text-sm space-y-1">
                        <p><strong>Type:</strong> Leave Application</p>
                        <p><strong>Student:</strong> {selectedRequest.studentId}</p>
                        <p><strong>Period:</strong> {new Date(selectedRequest.startDate).toLocaleDateString()} - {new Date(selectedRequest.endDate).toLocaleDateString()}</p>
                        <p><strong>Applied:</strong> {new Date(selectedRequest.appliedAt).toLocaleDateString()}</p>
                        <p><strong>Reason:</strong> {selectedRequest.reason}</p>
                      </div>
                    )}
                    
                    {selectedRequest.type === "room" && (
                      <div className="text-sm space-y-1">
                        <p><strong>Type:</strong> Room Transfer</p>
                        <p><strong>Student:</strong> {selectedRequest.studentId}</p>
                        <p><strong>Current Room:</strong> {selectedRequest.currentRoom}</p>
                        <p><strong>Requested Room:</strong> {selectedRequest.requestedRoom}</p>
                        <p><strong>Requested:</strong> {new Date(selectedRequest.requestedAt).toLocaleDateString()}</p>
                        <p><strong>Reason:</strong> {selectedRequest.reason}</p>
                      </div>
                    )}
                    
                    {selectedRequest.type === "document" && (
                      <div className="text-sm space-y-1">
                        <p><strong>Type:</strong> Document Request</p>
                        <p><strong>Student:</strong> {selectedRequest.studentId}</p>
                        <p><strong>Document:</strong> {selectedRequest.documentType}</p>
                        <p><strong>Purpose:</strong> {selectedRequest.purpose}</p>
                        <p><strong>Requested:</strong> {new Date(selectedRequest.requestedAt).toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="adminComment">Admin Comment</Label>
                    <Textarea
                      id="adminComment"
                      value={adminComment}
                      onChange={(e) => setAdminComment(e.target.value)}
                      placeholder="Add your comment or reason for approval/rejection..."
                      data-testid="input-admin-comment"
                    />
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      onClick={handleApprove}
                      disabled={isUpdating}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      data-testid="button-approve-request"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {isUpdating ? "Processing..." : "Approve"}
                    </Button>
                    <Button
                      onClick={handleReject}
                      disabled={isUpdating}
                      variant="destructive"
                      className="flex-1"
                      data-testid="button-reject-request"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      {isUpdating ? "Processing..." : "Reject"}
                    </Button>
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedRequest(null);
                      setAdminComment("");
                    }}
                    className="w-full"
                    data-testid="button-cancel-review"
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
