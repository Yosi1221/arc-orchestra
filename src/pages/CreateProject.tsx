import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProjectForm } from "@/components/forms/ProjectForm";
import { toast } from "@/hooks/use-toast";

interface ProjectData {
  name: string;
  description: string;
  category: string;
  priority: string;
  deadline: string;
  budget: string;
  goals: string[];
  requirements: string[];
  estimatedMembers: number;
}

export default function CreateProject() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateProject = async (projectData: ProjectData) => {
    setIsLoading(true);
    
    try {
      // Here you would typically save to database
      // For now, we'll simulate the process
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast({
        title: "Project Created!",
        description: `${projectData.name} has been successfully created and is ready for team members.`,
      });
      
      // Navigate back to projects page
      navigate("/projects");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create project. Please try again.",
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