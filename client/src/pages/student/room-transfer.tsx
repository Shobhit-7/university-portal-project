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
import { insertRoomTransferRequestSchema, type RoomTransferRequest } from "@shared/schema";
import { ArrowRightLeft, Clock, CheckCircle, XCircle, Home } from "lucide-react";

export default function RoomTransfer() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [requestedRoom, setRequestedRoom] = useState("");
  const [reason, setReason] = useState("");

  // Get student room transfer requests
  const { data: transferRequests = [], isLoading } = useQuery({
    queryKey: ["/api/students", profile?.id, "room-transfer-requests"],
    enabled: !!profile?.id,
  });

  // Create room transfer request mutation
  const createTransferRequestMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/room-transfer-requests", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Room transfer request submitted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students", profile?.id, "room-transfer-requests"] });
      setRequestedRoom("");
      setReason("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit room transfer request",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!profile?.id || !(profile as any)?.hostelRoom) {
      toast({
        title: "Error",
        description: "Student profile or current room information not found",
        variant: "destructive",
      });
      return;
    }

    try {
      const data = insertRoomTransferRequestSchema.parse({
        studentId: profile.id,
        currentRoom: profile.hostelRoom,
        requestedRoom,
        reason,
      });

      createTransferRequestMutation.mutate(data);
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
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="page-room-transfer">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Room Transfer</h2>
        <p className="text-muted-foreground">Request a room transfer and track your application status.</p>
      </div>

      {/* Current Room Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Home className="w-5 h-5" />
            <span>Current Room Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-1">Room Number</h4>
              <p className="text-2xl font-bold text-primary" data-testid="text-current-room">
                {profile?.hostelRoom || "Not assigned"}
              </p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-1">Hostel Block</h4>
              <p className="text-lg font-semibold" data-testid="text-current-block">
                {profile?.hostelBlock || "Not assigned"}
              </p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-1">Room Type</h4>
              <p className="text-lg font-semibold">
                Double Occupancy
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* New Transfer Request Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ArrowRightLeft className="w-5 h-5" />
              <span>Request Room Transfer</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="requestedRoom">Requested Room Number</Label>
                <Input
                  id="requestedRoom"
                  type="text"
                  value={requestedRoom}
                  onChange={(e) => setRequestedRoom(e.target.value)}
                  placeholder="e.g., B-301"
                  required
                  data-testid="input-requested-room"
                />
                <p className="text-sm text-muted-foreground">
                  Please contact hostel administration to check room availability
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reason">Reason for Transfer</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Please provide a detailed reason for your room transfer request..."
                  required
                  data-testid="input-reason"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={createTransferRequestMutation.isPending}
                data-testid="button-submit-request"
              >
                {createTransferRequestMutation.isPending ? "Submitting..." : "Submit Transfer Request"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Transfer Request History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Request History</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-4">Loading transfer requests...</div>
            ) : !transferRequests || transferRequests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No room transfer requests found. Submit your first request using the form.
              </div>
            ) : (
              <div className="space-y-4">
                {transferRequests.map((request: RoomTransferRequest) => (
                  <div key={request.id} className="p-4 border border-border rounded-lg" data-testid={`request-${request.id}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-medium text-foreground flex items-center space-x-2" data-testid={`text-request-${request.id}-rooms`}>
                          <span>{request.currentRoom}</span>
                          <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
                          <span>{request.requestedRoom}</span>
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`text-request-${request.id}-requested`}>
                          Requested on {new Date(request.requestedAt).toLocaleDateString()}
                        </p>
                      </div>
                      {getStatusBadge(request.status)}
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2" data-testid={`text-request-${request.id}-reason`}>
                      <strong>Reason:</strong> {request.reason}
                    </p>
                    
                    {request.adminComment && (
                      <p className="text-sm text-muted-foreground" data-testid={`text-request-${request.id}-comment`}>
                        <strong>Admin Comment:</strong> {request.adminComment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Available Rooms Info */}
      <Card>
        <CardHeader>
          <CardTitle>Available Room Types</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 border border-border rounded-lg">
              <h4 className="font-semibold mb-2">Single Occupancy</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Private room with attached bathroom</p>
                <p>• Study table and wardrobe</p>
                <p>• Wi-Fi and power backup</p>
                <p>• Available in blocks A & B</p>
              </div>
            </div>
            
            <div className="p-4 border border-border rounded-lg">
              <h4 className="font-semibold mb-2">Double Occupancy</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Shared room with roommate</p>
                <p>• Common bathroom facilities</p>
                <p>• Individual study spaces</p>
                <p>• Available in all blocks</p>
              </div>
            </div>
            
            <div className="p-4 border border-border rounded-lg">
              <h4 className="font-semibold mb-2">Triple Occupancy</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Economy option with 3 students</p>
                <p>• Shared facilities</p>
                <p>• Basic amenities provided</p>
                <p>• Available in block C</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
