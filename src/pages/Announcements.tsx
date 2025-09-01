import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { 
  Plus, 
  Search, 
  Filter, 
  Bell, 
  AlertCircle, 
  Info, 
  CheckCircle,
  Pin,
  Calendar,
  Edit,
  Trash2,
  Users,
  Megaphone
} from "lucide-react";
import { format } from "date-fns";

// Mock announcements data
const mockAnnouncements = [
  {
    id: 1,
    title: "New 3D Printer Installed",
    content: "The new Prusa MK4 is ready for use in Lab A. Please book time slots through the calendar system. Training session will be held this Friday at 2 PM.",
    priority: "normal",
    category: "general",
    author: "Admin",
    targetAudience: "all",
    isPinned: true,
    createdAt: new Date(2024, 10, 30, 14, 30),
    readBy: ["user1", "user2"],
    totalMembers: 24
  },
  {
    id: 2,
    title: "Competition Registration Deadline",
    content: "Don't forget to register for the Regional Robotics Championship by December 1st. All team members participating must submit their forms by this date.",
    priority: "high",
    category: "deadline",
    author: "John Smith",
    targetAudience: "all",
    isPinned: true,
    createdAt: new Date(2024, 10, 28, 9, 15),
    expiresAt: new Date(2024, 11, 1),
    readBy: ["user1", "user3"],
    totalMembers: 24
  },
  {
    id: 3,
    title: "Lab Maintenance Scheduled",
    content: "Lab B will be closed for maintenance on December 3rd from 8 AM to 2 PM. Please plan your work sessions accordingly.",
    priority: "normal",
    category: "maintenance",
    author: "Maintenance Team",
    targetAudience: "all",
    isPinned: false,
    createdAt: new Date(2024, 10, 26, 16, 45),
    readBy: ["user2"],
    totalMembers: 24
  },
  {
    id: 4,
    title: "Project Showcase Winners",
    content: "Congratulations to Team Alpha for winning the monthly project showcase with their autonomous navigation system! Great work everyone!",
    priority: "low",
    category: "achievement",
    author: "Dr. Rodriguez",
    targetAudience: "all",
    isPinned: false,
    createdAt: new Date(2024, 10, 25, 11, 20),
    readBy: ["user1", "user2", "user3"],
    totalMembers: 24
  }
];

const priorityColors = {
  low: "bg-gradient-to-r from-gray-500 to-slate-400 text-white",
  normal: "bg-gradient-to-r from-blue-500 to-indigo-400 text-white",
  high: "bg-gradient-to-r from-amber-500 to-orange-400 text-white",
  urgent: "bg-gradient-to-r from-red-500 to-rose-400 text-white"
};

const priorityIcons = {
  low: Info,
  normal: Bell,
  high: AlertCircle,
  urgent: AlertCircle
};

const categoryColors = {
  general: "bg-muted text-muted-foreground",
  project: "bg-blue-100 text-blue-800",
  event: "bg-green-100 text-green-800",
  deadline: "bg-red-100 text-red-800",
  achievement: "bg-yellow-100 text-yellow-800",
  maintenance: "bg-purple-100 text-purple-800"
};

export default function Announcements() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  
  // Create announcement form state
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: "",
    content: "",
    priority: "normal",
    category: "general",
    targetAudience: "all",
    isPinned: false,
    expiresAt: ""
  });

  // Mock admin check - replace with actual role check
  const isAdmin = true; // useAuth hook should provide role

  const filteredAnnouncements = mockAnnouncements.filter(announcement => {
    const matchesSearch = announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         announcement.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = priorityFilter === "all" || announcement.priority === priorityFilter;
    const matchesCategory = categoryFilter === "all" || announcement.category === categoryFilter;
    return matchesSearch && matchesPriority && matchesCategory;
  });

  const handleCreateAnnouncement = () => {
    // Here you would typically call an API to create the announcement
    console.log("Creating announcement:", newAnnouncement);
    setShowCreateDialog(false);
    setNewAnnouncement({
      title: "",
      content: "",
      priority: "normal",
      category: "general",
      targetAudience: "all",
      isPinned: false,
      expiresAt: ""
    });
  };

  const getReadPercentage = (readBy: string[], total: number) => {
    return Math.round((readBy.length / total) * 100);
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient">Announcements</h1>
          <p className="text-muted-foreground mt-1">Stay updated with the latest news and updates</p>
        </div>
        {isAdmin && (
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="btn-tech">
                <Plus className="w-4 h-4 mr-2" />
                New Announcement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Announcement</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                    placeholder="Enter announcement title"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Content</label>
                  <Textarea
                    value={newAnnouncement.content}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                    placeholder="Enter announcement content"
                    rows={4}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Priority</label>
                    <Select value={newAnnouncement.priority} onValueChange={(value) => setNewAnnouncement({ ...newAnnouncement, priority: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Category</label>
                    <Select value={newAnnouncement.category} onValueChange={(value) => setNewAnnouncement({ ...newAnnouncement, category: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="project">Project</SelectItem>
                        <SelectItem value="event">Event</SelectItem>
                        <SelectItem value="deadline">Deadline</SelectItem>
                        <SelectItem value="achievement">Achievement</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Target Audience</label>
                  <Select value={newAnnouncement.targetAudience} onValueChange={(value) => setNewAnnouncement({ ...newAnnouncement, targetAudience: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Members</SelectItem>
                      <SelectItem value="members">Members Only</SelectItem>
                      <SelectItem value="admins">Admins Only</SelectItem>
                      <SelectItem value="project_leads">Project Leads</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="pinned"
                    checked={newAnnouncement.isPinned}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, isPinned: e.target.checked })}
                  />
                  <label htmlFor="pinned" className="text-sm font-medium">Pin this announcement</label>
                </div>
                
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateAnnouncement} className="btn-tech">
                    Create Announcement
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Search and Filters */}
      <Card className="card-tech">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input 
                placeholder="Search announcements..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="project">Project</SelectItem>
                <SelectItem value="event">Event</SelectItem>
                <SelectItem value="deadline">Deadline</SelectItem>
                <SelectItem value="achievement">Achievement</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.map((announcement, index) => {
          const PriorityIcon = priorityIcons[announcement.priority as keyof typeof priorityIcons];
          const readPercentage = getReadPercentage(announcement.readBy, announcement.totalMembers);
          
          return (
            <Card key={announcement.id} className={`card-tech animate-slide-up ${announcement.isPinned ? 'ring-2 ring-primary/20' : ''}`} style={{ animationDelay: `${index * 100}ms` }}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3 flex-1">
                    {announcement.isPinned && (
                      <Pin className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-start gap-2 mb-2">
                        <PriorityIcon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{announcement.title}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={priorityColors[announcement.priority as keyof typeof priorityColors]}>
                              {announcement.priority}
                            </Badge>
                            <Badge className={categoryColors[announcement.category as keyof typeof categoryColors]}>
                              {announcement.category}
                            </Badge>
                            {announcement.isPinned && (
                              <Badge variant="outline" className="text-primary border-primary">
                                Pinned
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-muted-foreground mb-4">{announcement.content}</p>
                      
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center gap-4">
                          <span>By {announcement.author}</span>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {format(announcement.createdAt, 'MMM dd, yyyy h:mm a')}
                          </div>
                          {announcement.expiresAt && (
                            <div className="flex items-center gap-1 text-amber-600">
                              <AlertCircle className="w-3 h-3" />
                              Expires {format(announcement.expiresAt, 'MMM dd')}
                            </div>
                          )}
                        </div>
                        
                        {isAdmin && (
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              <span>{readPercentage}% read</span>
                            </div>
                            <div className="flex gap-1">
                              <Button variant="outline" size="sm" className="h-7 px-2">
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button variant="outline" size="sm" className="h-7 px-2">
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {isAdmin && (
                        <div className="mt-3 pt-3 border-t border-border/50">
                          <div className="w-full bg-muted rounded-full h-2">
                            <div 
                              className="bg-gradient-secondary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${readPercentage}%` }}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {announcement.readBy.length} of {announcement.totalMembers} members have read this
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredAnnouncements.length === 0 && (
        <Card className="card-tech">
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <Megaphone className="w-12 h-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No announcements found</p>
              <p className="text-sm">Try adjusting your search criteria or check back later.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}