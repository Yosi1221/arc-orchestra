import { useState } from "react";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Users,
  Settings,
  Eye,
  Edit,
  Trash2
} from "lucide-react";
import { format } from "date-fns";

// Mock sessions data
const mockSessions = [
  {
    id: 1,
    title: "Weekly Team Meeting",
    date: new Date(2024, 11, 1, 15, 0),
    duration: 2,
    location: "Lab A",
    participants: 8,
    maxParticipants: 12,
    type: "meeting",
    status: "scheduled",
    project: "Autonomous Rover"
  },
  {
    id: 2,
    title: "Sensor Workshop",
    date: new Date(2024, 11, 3, 10, 0),
    duration: 3,
    location: "Workshop Room",
    participants: 15,
    maxParticipants: 20,
    type: "workshop",
    status: "scheduled",
    project: "AI Vision System"
  },
  {
    id: 3,
    title: "Competition Prep",
    date: new Date(2024, 11, 5, 9, 0),
    duration: 4,
    location: "Main Lab",
    participants: 6,
    maxParticipants: 8,
    type: "competition",
    status: "scheduled",
    project: "Robotic Arm V2"
  }
];

const sessionTypes = {
  all: "All Sessions",
  workshop: "Workshops",
  meeting: "Meetings", 
  work: "Work Sessions",
  competition: "Competition",
  training: "Training"
};

const statusColors = {
  scheduled: "status-pending",
  active: "status-active",
  completed: "bg-gradient-to-r from-green-500 to-emerald-400 text-white",
  cancelled: "status-blocked"
};

export default function Calendar() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");

  const filteredSessions = mockSessions.filter(session => {
    const matchesSearch = session.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         session.project.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || session.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const getSessionsForDate = (date: Date) => {
    return filteredSessions.filter(session => 
      format(session.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
  };

  const selectedDateSessions = selectedDate ? getSessionsForDate(selectedDate) : [];

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient">Calendar</h1>
          <p className="text-muted-foreground mt-1">Manage sessions and track project activities</p>
        </div>
        <div className="flex gap-2">
          <div className="flex border border-border rounded-lg p-1">
            <button
              onClick={() => setViewMode("calendar")}
              className={`px-3 py-1 text-sm rounded-md transition-all duration-200 ${
                viewMode === "calendar" ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              }`}
            >
              Calendar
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
          <Button className="btn-tech">
            <Plus className="w-4 h-4 mr-2" />
            New Session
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
                placeholder="Search sessions..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(sessionTypes).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="btn-cyber">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </CardContent>
      </Card>

      {viewMode === "calendar" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <Card className="card-tech">
              <CardHeader>
                <CardTitle>Session Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md border-0"
                />
              </CardContent>
            </Card>
          </div>

          {/* Sessions for Selected Date */}
          <div>
            <Card className="card-tech">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5" />
                  {selectedDate ? format(selectedDate, 'MMM dd, yyyy') : 'Select a date'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {selectedDateSessions.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-8">
                    No sessions scheduled for this date
                  </p>
                ) : (
                  selectedDateSessions.map((session) => (
                    <div key={session.id} className="p-3 bg-muted/30 rounded-lg border border-border/50">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-sm">{session.title}</h4>
                        <Badge className={statusColors[session.status as keyof typeof statusColors]}>
                          {session.status}
                        </Badge>
                      </div>
                      
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3 h-3" />
                          {format(session.date, 'h:mm a')} ({session.duration}h)
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3 h-3" />
                          {session.location}
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-3 h-3" />
                          {session.participants}/{session.maxParticipants} participants
                        </div>
                      </div>
                      
                      <div className="flex gap-1 mt-2">
                        <Button variant="outline" size="sm" className="h-6 px-2">
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button variant="outline" size="sm" className="h-6 px-2">
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button variant="outline" size="sm" className="h-6 px-2">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* List View */
        <Card className="card-tech">
          <CardContent className="p-0">
            <div className="space-y-0">
              {filteredSessions.map((session, index) => (
                <div key={session.id} className="p-4 border-b border-border/50 last:border-b-0 hover:bg-muted/30 transition-all duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <h4 className="font-medium">{session.title}</h4>
                        <Badge className={statusColors[session.status as keyof typeof statusColors]}>
                          {session.status}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {session.type}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="w-3 h-3" />
                          {format(session.date, 'MMM dd, yyyy')}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {format(session.date, 'h:mm a')} ({session.duration}h)
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {session.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {session.participants}/{session.maxParticipants}
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground">Project: {session.project}</p>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {filteredSessions.length === 0 && (
        <Card className="card-tech">
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <CalendarIcon className="w-12 h-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No sessions found</p>
              <p className="text-sm">Try adjusting your search criteria or create a new session.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}