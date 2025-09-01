import { useState } from "react";
import { Plus, Search, Filter, Calendar, User, MoreVertical, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const tasks = [
  {
    id: 1,
    title: "Design sensor mount for rover",
    description: "Create CAD design for ultrasonic sensor mounting bracket",
    status: "todo",
    priority: "high",
    assignee: { name: "Alex Chen", avatar: "AC" },
    project: "Autonomous Rover",
    dueDate: "Dec 1, 2024",
    labels: ["hardware", "design"]
  },
  {
    id: 2,
    title: "Implement pathfinding algorithm",
    description: "Code A* algorithm for robot navigation system",
    status: "in-progress",
    priority: "high",
    assignee: { name: "Maya Patel", avatar: "MP" },
    project: "Autonomous Rover",
    dueDate: "Nov 28, 2024",
    labels: ["software", "ai"]
  },
  {
    id: 3,
    title: "Test computer vision model",
    description: "Validate object detection accuracy on test dataset", 
    status: "review",
    priority: "medium",
    assignee: { name: "Sarah Kim", avatar: "SK" },
    project: "AI Vision System",
    dueDate: "Dec 5, 2024",
    labels: ["testing", "ai"]
  },
  {
    id: 4,
    title: "Order servo motors",
    description: "Purchase high-torque servos for robotic arm joints",
    status: "done",
    priority: "medium",
    assignee: { name: "Mike Johnson", avatar: "MJ" },
    project: "Robotic Arm V2",
    dueDate: "Nov 20, 2024",
    labels: ["procurement", "hardware"]
  },
  {
    id: 5,
    title: "Write project documentation",
    description: "Document API and system architecture",
    status: "todo",
    priority: "low",
    assignee: { name: "Dev Sharma", avatar: "DS" },
    project: "AI Vision System",
    dueDate: "Dec 10, 2024",
    labels: ["documentation"]
  }
];

const statusColumns = {
  "todo": { name: "To Do", color: "bg-muted" },
  "in-progress": { name: "In Progress", color: "status-pending" },
  "review": { name: "In Review", color: "bg-gradient-to-r from-purple-500 to-violet-400 text-white" },
  "done": { name: "Done", color: "status-active" }
};

const priorityColors = {
  high: "bg-gradient-to-r from-red-500 to-rose-400 text-white",
  medium: "bg-gradient-to-r from-amber-500 to-orange-400 text-white",
  low: "bg-gradient-to-r from-gray-500 to-slate-400 text-white"
};

export default function Tasks() {
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");

  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.project.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTasksByStatus = (status: string) => {
    return filteredTasks.filter(task => task.status === status);
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient">Tasks</h1>
          <p className="text-muted-foreground mt-1">Track progress and manage team workload</p>
        </div>
        <div className="flex gap-2">
          <div className="flex border border-border rounded-lg p-1">
            <button
              onClick={() => setViewMode("kanban")}
              className={`px-3 py-1 text-sm rounded-md transition-all duration-200 ${
                viewMode === "kanban" ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              }`}
            >
              Kanban
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1 text-sm rounded-md transition-all duration-200 ${
                viewMode === "list" ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              }`}
            >
              List
            </button>
          </div>
          <Button className="btn-tech" onClick={() => console.log("Create new task functionality coming soon")}>
            <Plus className="w-4 h-4 mr-2" />
            New Task
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="card-tech">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input 
                placeholder="Search tasks..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="sm" className="btn-cyber" onClick={() => console.log("Filter functionality coming soon")}>
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Kanban View */}
      {viewMode === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.entries(statusColumns).map(([status, config]) => (
            <div key={status} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                  {config.name}
                </h3>
                <Badge variant="secondary" className="text-xs">
                  {getTasksByStatus(status).length}
                </Badge>
              </div>
              
              <div className="space-y-3">
                {getTasksByStatus(status).map((task, index) => (
                  <Card key={task.id} className="card-tech cursor-pointer hover:scale-[1.02] animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <h4 className="font-medium text-sm leading-tight">{task.title}</h4>
                        <Button variant="ghost" size="icon" className="w-6 h-6">
                          <MoreVertical className="w-3 h-3" />
                        </Button>
                      </div>
                      
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {task.description}
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {task.labels.map((label) => (
                          <Badge key={label} variant="outline" className="text-xs px-2 py-0.5">
                            {label}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge className={priorityColors[task.priority as keyof typeof priorityColors]}>
                          {task.priority}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-border/50">
                        <div className="flex items-center space-x-2">
                          <Avatar className="w-6 h-6">
                            <AvatarImage src="" alt={task.assignee.name} />
                            <AvatarFallback className="text-xs bg-gradient-primary text-primary-foreground">
                              {task.assignee.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-muted-foreground">{task.assignee.name}</span>
                        </div>
                        
                        <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          <span>{task.dueDate}</span>
                        </div>
                      </div>
                      
                      <div className="text-xs text-muted-foreground">
                        <span className="font-medium">{task.project}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {viewMode === "list" && (
        <Card className="card-tech">
          <CardContent className="p-0">
            <div className="space-y-0">
              {filteredTasks.map((task, index) => (
                <div key={task.id} className="p-4 border-b border-border/50 last:border-b-0 hover:bg-muted/30 transition-all duration-200 animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium">{task.title}</h4>
                        <Badge className={`${statusColumns[task.status as keyof typeof statusColumns].color} text-xs`}>
                          {statusColumns[task.status as keyof typeof statusColumns].name}
                        </Badge>
                        <Badge className={`${priorityColors[task.priority as keyof typeof priorityColors]} text-xs`}>
                          {task.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{task.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>{task.project}</span>
                        <div className="flex items-center space-x-1">
                          <User className="w-3 h-3" />
                          <span>{task.assignee.name}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{task.dueDate}</span>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {filteredTasks.length === 0 && (
        <Card className="card-tech">
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <Search className="w-12 h-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No tasks found</p>
              <p className="text-sm">Try adjusting your search criteria or create a new task.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}