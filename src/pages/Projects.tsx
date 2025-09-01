import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Plus, 
  Search, 
  Filter, 
  Users, 
  Calendar,
  MoreVertical,
  Eye,
  Edit,
  Trash2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

const projects = [
  {
    id: 1,
    name: "Autonomous Rover",
    description: "Developing a self-navigating rover for competition using advanced sensors and AI pathfinding algorithms.",
    status: "active",
    progress: 75,
    priority: "high",
    members: ["Alex Chen", "Maya Patel", "Jake Wilson", "Emma Davis"],
    deadline: "Dec 15, 2024",
    category: "Competition",
    budget: "$2,500"
  },
  {
    id: 2,
    name: "AI Vision System",
    description: "Computer vision system for object detection and classification using TensorFlow and OpenCV.",
    status: "pending",
    progress: 45,
    priority: "medium",
    members: ["Sarah Kim", "Dev Sharma"],
    deadline: "Jan 20, 2025",
    category: "Research",
    budget: "$1,200"
  },
  {
    id: 3,
    name: "Robotic Arm V2",
    description: "Enhanced 6-DOF robotic arm with improved precision and payload capacity for lab demonstrations.",
    status: "active",
    progress: 90,
    priority: "high",
    members: ["Mike Johnson", "Lisa Zhang", "Tom Brown"],
    deadline: "Nov 30, 2024",
    category: "Hardware",
    budget: "$3,800"
  },
  {
    id: 4,
    name: "Drone Swarm Communication",
    description: "Implementing mesh networking for coordinated drone swarm behaviors and formations.",
    status: "planning",
    progress: 15,
    priority: "low",
    members: ["Rachel Green", "Chris Lee"],
    deadline: "Mar 15, 2025",
    category: "Research",
    budget: "$1,800"
  },
  {
    id: 5,
    name: "Smart Workshop Assistant",
    description: "IoT system for inventory management and tool tracking in the robotics lab.",
    status: "completed",
    progress: 100,
    priority: "medium",
    members: ["Amy Foster", "Jason Park", "Nina Rodriguez"],
    deadline: "Oct 15, 2024",
    category: "Software",
    budget: "$900"
  },
  {
    id: 6,
    name: "Bipedal Walking Robot",
    description: "Humanoid robot focusing on dynamic balance and natural gait patterns.",
    status: "active",
    progress: 60,
    priority: "high",
    members: ["Kevin Wu", "Sophie Martinez", "Daniel Kim", "Zara Ahmed"],
    deadline: "Feb 28, 2025",
    category: "Competition",
    budget: "$4,200"
  }
];

const statusColors = {
  active: "status-active",
  pending: "status-pending", 
  planning: "bg-gradient-to-r from-blue-500 to-indigo-400 text-white",
  completed: "bg-gradient-to-r from-green-500 to-emerald-400 text-white",
  blocked: "status-blocked"
};

const priorityColors = {
  high: "bg-gradient-to-r from-red-500 to-rose-400 text-white",
  medium: "bg-gradient-to-r from-amber-500 to-orange-400 text-white", 
  low: "bg-gradient-to-r from-gray-500 to-slate-400 text-white"
};

export default function Projects() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || project.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient">Projects</h1>
          <p className="text-muted-foreground mt-1">Manage and track all robotics projects</p>
        </div>
        <Button className="btn-tech" onClick={() => navigate("/projects/create")}>
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      {/* Filters */}
      <Card className="card-tech">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input 
                placeholder="Search projects..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="planning">Planning</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="blocked">Blocked</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="btn-cyber" onClick={() => console.log("Advanced filters coming soon")}>
              <Filter className="w-4 h-4 mr-2" />
              More Filters
            </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Project Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProjects.map((project, index) => (
          <Card key={project.id} className="card-tech animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{project.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{project.category}</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => console.log(`Viewing project ${project.id}`)}>
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => console.log(`Editing project ${project.id}`)}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Project
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive" onClick={() => console.log(`Deleting project ${project.id}`)}>
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground line-clamp-2">
                {project.description}
              </p>

              <div className="flex items-center gap-2">
                <Badge className={statusColors[project.status as keyof typeof statusColors]}>
                  {project.status}
                </Badge>
                <Badge className={priorityColors[project.priority as keyof typeof priorityColors]}>
                  {project.priority}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{project.progress}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-gradient-secondary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{project.members.length} members</span>
                  </div>
                  <span className="font-medium text-secondary">{project.budget}</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{project.deadline}</span>
                </div>
              </div>

              <Button className="w-full btn-cyber" size="sm" onClick={() => console.log(`Viewing project: ${project.name}`)}>
                View Project
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <Card className="card-tech">
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <Search className="w-12 h-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No projects found</p>
              <p className="text-sm">Try adjusting your search criteria or create a new project.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}