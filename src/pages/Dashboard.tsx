import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Bot, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Users, 
  Zap,
  AlertCircle,
  CheckCircle,
  Plus,
  ArrowRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Mock data for dashboard
const stats = [
  { title: "Active Projects", value: "8", change: "+2", icon: Bot, trend: "up" },
  { title: "Team Members", value: "24", change: "+3", icon: Users, trend: "up" },
  { title: "Tasks This Week", value: "42", change: "-5", icon: Clock, trend: "down" },
  { title: "Completion Rate", value: "89%", change: "+12%", icon: TrendingUp, trend: "up" },
];

const recentProjects = [
  {
    id: 1,
    name: "Autonomous Rover",
    status: "active",
    progress: 75,
    members: ["Alex Chen", "Maya Patel", "Jake Wilson"],
    deadline: "Dec 15, 2024"
  },
  {
    id: 2,
    name: "AI Vision System",
    status: "pending",
    progress: 45,
    members: ["Sarah Kim", "Dev Sharma"],
    deadline: "Jan 20, 2025"
  },
  {
    id: 3,
    name: "Robotic Arm V2",
    status: "active",
    progress: 90,
    members: ["Mike Johnson", "Lisa Zhang", "Tom Brown"],
    deadline: "Nov 30, 2024"
  }
];

const upcomingEvents = [
  { title: "Weekly Team Meeting", date: "Today, 3:00 PM", type: "meeting" },
  { title: "Workshop: Advanced Sensors", date: "Tomorrow, 10:00 AM", type: "workshop" },
  { title: "Competition Prep", date: "Dec 5, 2024", type: "competition" },
];

const recentAnnouncements = [
  {
    title: "New 3D Printer Installed",
    content: "The new Prusa MK4 is ready for use in Lab A. Please book time slots through the calendar.",
    time: "2 hours ago",
    priority: "normal"
  },
  {
    title: "Competition Registration Deadline",
    content: "Don't forget to register for the Regional Robotics Championship by December 1st.",
    time: "1 day ago",
    priority: "high"
  }
];

export default function Dashboard() {
  const navigate = useNavigate();
  
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back to ARC Mission Control</p>
        </div>
        <Button className="btn-tech" onClick={() => navigate("/projects/create")}>
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={stat.title} className="card-tech animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    <span className={`text-sm ${stat.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                      {stat.change}
                    </span>
                    <span className="text-xs text-muted-foreground ml-1">from last week</span>
                  </div>
                </div>
                <div className="bg-gradient-primary p-3 rounded-lg">
                  <stat.icon className="w-6 h-6 text-primary-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Projects */}
        <div className="lg:col-span-2">
          <Card className="card-tech">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Active Projects</span>
                <Button variant="outline" size="sm" onClick={() => navigate("/projects")}>View All</Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentProjects.map((project) => (
                <div key={project.id} className="p-4 bg-muted/30 rounded-lg border border-border/50 hover:bg-muted/50 transition-all duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-lg">{project.name}</h3>
                    <Badge className={`
                      ${project.status === 'active' ? 'status-active' : 'status-pending'}
                    `}>
                      {project.status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Progress</span>
                    <span className="text-sm font-medium">{project.progress}%</span>
                  </div>
                  
                  <div className="w-full bg-muted rounded-full h-2 mb-3">
                    <div 
                      className="bg-gradient-secondary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{project.members.length} members</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{project.deadline}</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Content */}
        <div className="space-y-6">
          {/* Upcoming Events */}
          <Card className="card-tech">
            <CardHeader>
              <CardTitle className="text-lg">Upcoming Events</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingEvents.map((event, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-muted/30 rounded-lg">
                  <div className="bg-gradient-secondary p-2 rounded-lg">
                    <Calendar className="w-4 h-4 text-secondary-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{event.title}</p>
                    <p className="text-xs text-muted-foreground">{event.date}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Announcements */}
          <Card className="card-tech">
            <CardHeader>
              <CardTitle className="text-lg">Recent Announcements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentAnnouncements.map((announcement, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-start space-x-2">
                    {announcement.priority === 'high' ? (
                      <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm">{announcement.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{announcement.content}</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">{announcement.time}</p>
                    </div>
                  </div>
                  {index < recentAnnouncements.length - 1 && (
                    <div className="border-b border-border/30" />
                  )}
                </div>
              ))}
              <Button variant="outline" className="w-full mt-3" size="sm" onClick={() => navigate("/announcements")}>
                View All Announcements
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}