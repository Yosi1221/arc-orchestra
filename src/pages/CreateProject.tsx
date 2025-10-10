import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProjectForm } from "@/components/forms/ProjectForm";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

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

export default function CreateProject() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateProject = async (projectData: ProjectData) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create a project",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const { data, error } = await supabase
        .from("projects")
        .insert({
          name: projectData.name,
          description: projectData.description,
          category: projectData.category,
          priority: projectData.priority,
          deadline: projectData.deadline || null,
          budget: projectData.budget,
          estimated_members: projectData.estimated_members,
          goals: projectData.goals,
          requirements: projectData.requirements,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      toast({
        title: "Project Created!",
        description: `${projectData.name} has been successfully created and is ready for team members.`,
      });
      
      // Navigate back to projects page
      navigate("/projects");
    } catch (error: any) {
      console.error("Error creating project:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create project. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/projects");
  };

  return (
    <ProjectForm
      onSubmit={handleCreateProject}
      onCancel={handleCancel}
      isLoading={isLoading}
    />
  );
}