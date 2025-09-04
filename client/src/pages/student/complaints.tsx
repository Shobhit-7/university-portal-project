import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertComplaintSchema, type Complaint } from "@shared/schema";
import { AlertTriangle, Clock, CheckCircle, Settings, Wrench, Wifi } from "lucide-react";

const complaintCategories = [
  { value: "infrastructure", label: "Infrastructure", icon: Settings },
  { value: "maintenance", label: "Maintenance", icon: Wrench },
  { value: "internet", label: "Internet/WiFi", icon: Wifi },
  { value: "mess", label: "Mess/Food", icon: AlertTriangle },
  { value: "security", label: "Security", icon: AlertTriangle },
  { value: "other", label: "Other", icon: AlertTriangle },
];

const priorityLevels = [
  { value: "low", label: "Low", color: "bg-green-100 text-green-700" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-700" },
  { value: "high", label: "High", color: "bg-red-100 text-red-700" },
];

export default function Complaints() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");

  // Get student complaints
  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["/api/students", profile?.id, "complaints"],
    enabled: !!profile?.id,
  });

  // Create complaint mutation
  const createComplaintMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/complaints", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Complaint submitted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students", profile?.id, "complaints"] });
      setCategory("");
      setSubject("");
      setDescription("");
      setPriority("medium");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit complaint",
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
      const data = insertComplaintSchema.parse({
        studentId: profile.id,
        category,
        subject,
        description,
        priority,
      });

      createComplaintMutation.mutate(data);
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
      case "resolved":
        return <Badge className="bg-green-100 text-green-700"><CheckCircle className="w-3 h-3 mr-1" />Resolved</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-100 text-blue-700"><Clock className="w-3 h-3 mr-1" />In Progress</Badge>;
      case "closed":
        return <Badge variant="secondary">Closed</Badge>;
      default:
        return <Badge variant="outline"><AlertTriangle className="w-3 h-3 mr-1" />Open</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    const priorityLevel = priorityLevels.find(p => p.value === priority);
    return <Badge className={priorityLevel?.color}>{priorityLevel?.label}</Badge>;
  };

  const getCategoryIcon = (categoryValue: string) => {
    const category = complaintCategories.find(c => c.value === categoryValue);
    const Icon = category?.icon || AlertTriangle;
    return <Icon className="w-4 h-4" />;
  };

  if (!user || user.role !== "student") {
    return <div>Access denied. This page is only available to students.</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" data-testid="page-complaints">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Complaints & Issues</h2>
        <p className="text-muted-foreground">Report hostel and infrastructure issues, and track resolution status.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* New Complaint Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Submit New Complaint</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory} required>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {complaintCategories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          <div className="flex items-center space-x-2">
                            <cat.icon className="w-4 h-4" />
                            <span>{cat.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger data-testid="select-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {priorityLevels.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief description of the issue"
                  required
                  data-testid="input-subject"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Detailed Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide detailed information about the issue, location, and when it occurred..."
                  required
                  className="min-h-[100px]"
                  data-testid="input-description"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={createComplaintMutation.isPending}
                data-testid="button-submit-complaint"
              >
                {createComplaintMutation.isPending ? "Submitting..." : "Submit Complaint"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Complaint History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Your Complaints</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-4">Loading complaints...</div>
            ) : !complaints || complaints.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No complaints found. Submit your first complaint using the form.
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {complaints.map((complaint: Complaint) => (
                  <div key={complaint.id} className="p-4 border border-border rounded-lg" data-testid={`complaint-${complaint.id}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-start space-x-2">
                        {getCategoryIcon(complaint.category)}
                        <div>
                          <p className="font-medium text-foreground" data-testid={`text-complaint-${complaint.id}-subject`}>
                            {complaint.subject}
                          </p>
                          <p className="text-sm text-muted-foreground capitalize">
                            {complaint.category} • {new Date(complaint.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col space-y-1">
                        {getStatusBadge(complaint.status)}
                        {getPriorityBadge(complaint.priority)}
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2" data-testid={`text-complaint-${complaint.id}-description`}>
                      {complaint.description}
                    </p>
                    
                    {complaint.adminComment && (
                      <div className="mt-2 p-2 bg-muted rounded border-l-4 border-primary">
                        <p className="text-sm font-medium text-foreground">Admin Response:</p>
                        <p className="text-sm text-muted-foreground" data-testid={`text-complaint-${complaint.id}-comment`}>
                          {complaint.adminComment}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Contact Info */}
      <Card>
        <CardHeader>
          <CardTitle>Emergency Contacts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 border border-border rounded-lg">
              <h4 className="font-semibold mb-2 text-red-600">Emergency</h4>
              <p className="text-2xl font-bold">100</p>
              <p className="text-sm text-muted-foreground">Fire/Police/Medical</p>
            </div>
            
            <div className="text-center p-4 border border-border rounded-lg">
              <h4 className="font-semibold mb-2">Hostel Warden</h4>
              <p className="text-lg font-bold">+91-xxx-xxx-xxxx</p>
              <p className="text-sm text-muted-foreground">24/7 Available</p>
            </div>
            
            <div className="text-center p-4 border border-border rounded-lg">
              <h4 className="font-semibold mb-2">Maintenance</h4>
              <p className="text-lg font-bold">+91-xxx-xxx-xxxx</p>
              <p className="text-sm text-muted-foreground">9 AM - 6 PM</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
