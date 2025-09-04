import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Utensils, Check } from "lucide-react";

const messTypes = [
  { value: "vegetarian", label: "Vegetarian", description: "Vegetarian meals only" },
  { value: "non_vegetarian", label: "Non-Vegetarian", description: "Both vegetarian and non-vegetarian options" },
  { value: "vegan", label: "Vegan", description: "Plant-based meals only" },
];

export default function MessSubscription() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedMessType, setSelectedMessType] = useState((profile as any)?.messType || "vegetarian");

  // Update mess subscription mutation
  const updateMessMutation = useMutation({
    mutationFn: async (messType: string) => {
      return await apiRequest("PATCH", `/api/students/${profile?.id}`, { messType });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Mess subscription updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/students", user?.id, "profile"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update mess subscription",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMessMutation.mutate(selectedMessType);
  };

  if (!user || user.role !== "student") {
    return <div>Access denied. This page is only available to students.</div>;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6" data-testid="page-mess-subscription">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Mess Subscription</h2>
        <p className="text-muted-foreground">Manage your hostel mess meal preferences and subscription.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Subscription */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Check className="w-5 h-5 text-green-600" />
              <span>Current Subscription</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Meal Plan</span>
                <Badge className="bg-green-100 text-green-700 capitalize" data-testid="badge-current-plan">
                  {(profile as any)?.messType?.replace('_', '-') || "Vegetarian"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {(profile as any)?.messType === "vegetarian" && "Vegetarian meals only"}
                {(profile as any)?.messType === "non_vegetarian" && "Both vegetarian and non-vegetarian options"}
                {(profile as any)?.messType === "vegan" && "Plant-based meals only"}
                {!(profile as any)?.messType && "Vegetarian meals only"}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Subscription Details</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Monthly subscription active</p>
                <p>• 3 meals per day included</p>
                <p>• Weekend special menu</p>
                <p>• Valid until end of semester</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Update Subscription */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Utensils className="w-5 h-5" />
              <span>Update Meal Plan</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-3">
                <Label>Select Meal Plan</Label>
                <RadioGroup
                  value={selectedMessType}
                  onValueChange={setSelectedMessType}
                  data-testid="radio-group-mess-type"
                >
                  {messTypes.map((type) => (
                    <div key={type.value} className="flex items-start space-x-3 p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                      <RadioGroupItem
                        value={type.value}
                        id={type.value}
                        className="mt-1"
                        data-testid={`radio-${type.value}`}
                      />
                      <div className="flex-1">
                        <Label htmlFor={type.value} className="font-medium cursor-pointer">
                          {type.label}
                        </Label>
                        <p className="text-sm text-muted-foreground mt-1">
                          {type.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={updateMessMutation.isPending || selectedMessType === profile?.messType}
                data-testid="button-update-subscription"
              >
                {updateMessMutation.isPending ? "Updating..." : "Update Subscription"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Meal Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Meal Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Breakfast (7:00 AM - 9:30 AM)</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Fresh fruits and juice</p>
                <p>• Toast, cereals, and oats</p>
                <p>• Traditional Indian breakfast</p>
                <p>• Tea and coffee</p>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Lunch (12:00 PM - 2:30 PM)</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Rice and roti</p>
                <p>• Dal and curry</p>
                <p>• Seasonal vegetables</p>
                <p>• Salad and curd</p>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Dinner (7:00 PM - 10:00 PM)</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• Full meal with variety</p>
                <p>• Special weekend menu</p>
                <p>• Dessert on festivals</p>
                <p>• Late night snacks</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
