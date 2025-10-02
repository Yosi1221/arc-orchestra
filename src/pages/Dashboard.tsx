import { useNavigate } from "react-router-dom";
import { 
  Bot, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Users, 
  AlertCircle,
  CheckCircle,
  Plus,
  ArrowRight,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useDashboardData } from "@/hooks/useDashboardData";
import { format } from "date-fns";

export default function Dashboard() {
  const navigate = useNavigate();
  const { stats, recentProjects, upcomingSessions, recentAnnouncements, isLoading } = useDashboardData();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const statsData = [
    { title: "Active Projects", value: stats?.activeProjects || 0, icon: Bot, trend: "up" },
    { title: "Team Members", value: stats?.totalMembers || 0, icon: Users, trend: "up" },
    { title: "Upcoming Sessions", value: stats?.upcomingSessions || 0, icon: Clock, trend: "neutral" },
    { title: "Announcements", value: stats?.recentAnnouncements || 0, icon: TrendingUp, trend: "neutral" },
  ];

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
        {statsData.map((stat, index) => (
          <Card key={stat.title} className="card-tech animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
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
                <span>Recent Projects</span>
                <Button variant="outline" size="sm" onClick={() => navigate("/projects")}>View All</Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentProjects.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No projects yet. Create your first project!</p>
                  <Button className="mt-4" onClick={() => navigate("/projects/create")}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Project
                  </Button>
                </div>
              ) : (
                recentProjects.map((project) => (
                  <div 
                    key={project.id} 
                    className="p-4 bg-muted/30 rounded-lg border border-border/50 hover:bg-muted/50 transition-all duration-200 cursor-pointer"
                    onClick={() => navigate("/projects")}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-lg">{project.name}</h3>
                      <Badge className={`
                        ${project.status === 'active' ? 'bg-green-500/10 text-green-500 border-green-500/30' : 
                          project.status === 'planning' ? 'bg-blue-500/10 text-blue-500 border-blue-500/30' :
                          project.status === 'completed' ? 'bg-purple-500/10 text-purple-500 border-purple-500/30' :
                          'bg-amber-500/10 text-amber-500 border-amber-500/30'}
                      `}>
                        {project.status}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <Bot className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{project.category}</span>
                      </div>
                      {project.deadline && (
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">{format(new Date(project.deadline), 'MMM dd, yyyy')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Content */}
        <div className="space-y-6">
          {/* Upcoming Sessions */}
          <Card className="card-tech">
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                <span>Upcoming Events</span>
                <Button variant="ghost" size="sm" onClick={() => navigate("/calendar")}>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingSessions.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground text-sm">
                  <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No upcoming sessions</p>
                </div>
              ) : (
                upcomingSessions.map((session) => (
                  <div 
                    key={session.id} 
                    className="flex items-start space-x-3 p-3 bg-muted/30 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => navigate("/calendar")}
                  >
                    <div className="bg-gradient-secondary p-2 rounded-lg">
                      <Calendar className="w-4 h-4 text-secondary-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{session.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(session.session_date), 'MMM dd, yyyy • h:mm a')}
                      </p>
                      {session.location && (
                        <p className="text-xs text-muted-foreground mt-1">📍 {session.location}</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Announcements */}
          <Card className="card-tech">
            <CardHeader>
              <CardTitle className="text-lg">Recent Announcements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentAnnouncements.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground text-sm">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No announcements yet</p>
                </div>
              ) : (
                <>
                  {recentAnnouncements.map((announcement, index) => (
                    <div key={announcement.id} className="space-y-2">
                      <div className="flex items-start space-x-2">
                        {announcement.priority === 'high' ? (
                          <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                        ) : (
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm">{announcement.title}</h4>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {announcement.content}
                          </p>
                          <p className="text-xs text-muted-foreground/70 mt-1">
                            {format(new Date(announcement.created_at), 'MMM dd, yyyy')}
                          </p>
                        </div>
                      </div>
                      {index < recentAnnouncements.length - 1 && (
                        <div className="border-b border-border/30" />
                      )}
                    </div>
                  ))}
                  <Button 
                    variant="outline" 
                    className="w-full mt-3" 
                    size="sm" 
                    onClick={() => navigate("/announcements")}
                  >
                    View All Announcements
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
