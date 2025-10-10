import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Calendar, DollarSign, Users, Target, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface ProjectFormProps {
  onSubmit: (data: ProjectData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  initialData?: any;
  isEditing?: boolean;
}

interface ProjectData {
  name: string;
  description: string;
  category: string;
  priority: string;
  deadline: string;
  budget: string;
  goals: string[];
  requirements: string[];
  estimated_members: number;
}

const categories = [
  "Competition",
  "Research", 
  "Hardware",
  "Software",
  "Workshop",
  "Educational"
];

const priorities = [
  { value: "low", label: "Low Priority", color: "bg-gradient-to-r from-gray-500 to-slate-400 text-white" },
  { value: "medium", label: "Medium Priority", color: "bg-gradient-to-r from-amber-500 to-orange-400 text-white" },
  { value: "high", label: "High Priority", color: "bg-gradient-to-r from-red-500 to-rose-400 text-white" }
];

export function ProjectForm({ 
  onSubmit, 
  onCancel, 
  isLoading = false,
  initialData,
  isEditing = false 
}: ProjectFormProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState<ProjectData>({
    name: initialData?.name || "",
    description: initialData?.description || "",
    category: initialData?.category || "",
    priority: initialData?.priority || "medium",
    deadline: initialData?.deadline || "",
    budget: initialData?.budget || "",
    goals: initialData?.goals || [],
    requirements: initialData?.requirements || [],
    estimated_members: initialData?.estimated_members || 3
  });
  
  const [newGoal, setNewGoal] = useState("");
  const [newRequirement, setNewRequirement] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Project name is required.",
        variant: "destructive",
      });
      return;
    }
    
    if (!formData.description.trim()) {
      toast({
        title: "Validation Error", 
        description: "Project description is required.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.category) {
      toast({
        title: "Validation Error",
        description: "Please select a project category.",
        variant: "destructive",
      });
      return;
    }

    onSubmit(formData);
  };

  const addGoal = () => {
    if (newGoal.trim()) {
      setFormData(prev => ({
        ...prev,
        goals: [...prev.goals, newGoal.trim()]
      }));
      setNewGoal("");
    }
  };

  const removeGoal = (index: number) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.filter((_, i) => i !== index)
    }));
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setFormData(prev => ({
        ...prev,
        requirements: [...prev.requirements, newRequirement.trim()]
      }));
      setNewRequirement("");
    }
  };

  const removeRequirement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        <Card className="card-tech">
          <CardHeader>
            <CardTitle className="text-2xl text-gradient flex items-center gap-2">
              <Target className="w-6 h-6" />
              {isEditing ? 'Edit Project' : 'Create New Project'}
            </CardTitle>
            <p className="text-muted-foreground">
              {isEditing ? 'Update your robotics project goals, requirements, and timeline' : 'Define your robotics project goals, requirements, and timeline'}
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Basic Information */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Basic Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Project Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter project name..."
                      className="w-full"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select 
                      value={formData.category} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category.toLowerCase()}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Project Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your project, its purpose, and expected outcomes..."
                    className="min-h-[100px]"
                  />
                </div>
              </div>

              {/* Project Details */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Project Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority Level</Label>
                    <Select 
                      value={formData.priority} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {priorities.map((priority) => (
                          <SelectItem key={priority.value} value={priority.value}>
                            {priority.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="deadline">Target Deadline</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="budget">Estimated Budget</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="budget"
                        value={formData.budget}
                        onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
                        placeholder="2500"
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="members">Estimated Team Size</Label>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <Input
                      id="members"
                      type="number"
                      min="1"
                      max="20"
                      value={formData.estimated_members}
                      onChange={(e) => setFormData(prev => ({ ...prev, estimated_members: parseInt(e.target.value) || 1 }))}
                      className="w-24"
                    />
                    <span className="text-sm text-muted-foreground">members</span>
                  </div>
                </div>
              </div>

              {/* Goals */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Project Goals</h3>
                
                <div className="flex gap-2">
                  <Input
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    placeholder="Add a project goal..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addGoal())}
                  />
                  <Button type="button" onClick={addGoal} variant="outline">
                    Add Goal
                  </Button>
                </div>
                
                {formData.goals.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.goals.map((goal, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        {goal}
                        <X
                          className="w-3 h-3 cursor-pointer hover:text-destructive"
                          onClick={() => removeGoal(index)}
                        />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Requirements */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Technical Requirements</h3>
                
                <div className="flex gap-2">
                  <Input
                    value={newRequirement}
                    onChange={(e) => setNewRequirement(e.target.value)}
                    placeholder="Add a technical requirement..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
                  />
                  <Button type="button" onClick={addRequirement} variant="outline">
                    Add Requirement
                  </Button>
                </div>
                
                {formData.requirements.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.requirements.map((req, index) => (
                      <Badge key={index} variant="outline" className="flex items-center gap-1">
                        {req}
                        <X
                          className="w-3 h-3 cursor-pointer hover:text-destructive"
                          onClick={() => removeRequirement(index)}
                        />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-4 pt-6 border-t">
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancel
                </Button>
                <Button type="submit" className="btn-tech" disabled={isLoading}>
                  {isLoading ? (isEditing ? "Updating..." : "Creating...") : (isEditing ? "Update Project" : "Create Project")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
