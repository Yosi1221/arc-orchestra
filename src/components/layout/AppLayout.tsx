import * as React from "react";
const { useState, useEffect } = React;
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { 
  Bot, 
  Calendar, 
  FolderOpen, 
  Home, 
  ListTodo, 
  MessageSquare, 
  Settings, 
  Users,
  Menu,
  X,
  Zap,
  LogOut,
  Shield,
  Activity
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useProfile } from "@/hooks/useProfile";
import { TeamChatbot } from "@/components/chatbot/TeamChatbot";
import arcLogo from "@/assets/arc-logo.png";

const navigationItems = [
  { name: "DASHBOARD", href: "/", icon: Home },
  { name: "PROJECTS", href: "/projects", icon: FolderOpen },
  { name: "TASKS", href: "/tasks", icon: ListTodo },
  { name: "MEMBERS", href: "/members", icon: Users },
  { name: "CALENDAR", href: "/calendar", icon: Calendar },
  { name: "ANNOUNCEMENTS", href: "/announcements", icon: MessageSquare },
];

export function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user } = useAuth();
  const { toast } = useToast();
  const { profile, isProfileComplete, loading } = useProfile();

  // Check if user needs to complete profile
  useEffect(() => {
    if (!loading && user && !isProfileComplete() && location.pathname !== '/profile/setup') {
      // Only redirect members (not admins) to profile setup
      const userRole = user.user_metadata?.role;
      if (userRole === 'member') {
        navigate('/profile/setup');
      }
    }
  }, [user, profile, loading, isProfileComplete, location.pathname, navigate]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "CONNECTION TERMINATED",
        description: "System logout successful.",
      });
    } catch (error) {
      toast({
        title: "ERROR",
        description: "Failed to terminate connection. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-hero relative overflow-hidden">
        {/* Cyber Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.05)_1px,transparent_1px)] bg-[size:100px_100px] opacity-30"></div>
        
        {/* Circuit Pattern Overlay */}
        <div className="absolute inset-0 bg-gradient-subtle opacity-50"></div>

        <div className="flex h-screen relative z-10">
          {/* Sidebar */}
          <div className={`${isSidebarOpen ? 'w-64' : 'w-16'} transition-cyber bg-gradient-to-b from-sidebar via-sidebar to-sidebar/90 border-r border-sidebar-border backdrop-blur-xl relative`}>
            {/* Neon Accent Line */}
            <div className="absolute inset-y-0 right-0 w-0.5 bg-gradient-to-b from-primary via-accent to-secondary animate-glow-pulse"></div>
            
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="p-4 border-b border-sidebar-border/50">
                <div className="flex items-center justify-between">
                  <div className={`flex items-center space-x-3 ${!isSidebarOpen && 'justify-center'}`}>
                    <div className="relative p-2 rounded-lg bg-gradient-to-br from-amber-400/10 to-amber-600/10 border border-amber-500/20">
                      <img 
                        src={arcLogo} 
                        alt="Alpha Robotics Club" 
                        className="h-8 w-8 object-contain drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]"
                      />
                      <div className="absolute inset-0 bg-amber-400/5 rounded-lg animate-pulse"></div>
                    </div>
                    {isSidebarOpen && (
                      <div>
                        <h1 className="text-lg font-orbitron font-bold bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-transparent">ALPHA RC</h1>
                        <p className="text-xs text-sidebar-foreground/70 font-jetbrains">&gt; ROBOTICS_CLUB</p>
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-primary transition-cyber"
                  >
                    {isSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex-1 p-4 space-y-2">
                {navigationItems.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Button
                      key={item.name}
                      variant="ghost"
                      className={`w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-primary transition-cyber relative group ${
                        isActive 
                          ? 'bg-gradient-to-r from-primary/20 to-accent/10 text-primary border-l-2 border-primary shadow-cyan' 
                          : ''
                      }`}
                      onClick={() => navigate(item.href)}
                    >
                      <item.icon className="w-5 h-5 mr-3 group-hover:animate-glow-pulse" />
                      {isSidebarOpen && <span className="font-rajdhani font-semibold">{item.name}</span>}
                    </Button>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-sidebar-border/50 space-y-2">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-accent transition-cyber"
                  onClick={() => navigate('/settings')}
                >
                  <Settings className="w-5 h-5 mr-3" />
                  {isSidebarOpen && <span className="font-rajdhani font-semibold">SETTINGS</span>}
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleSignOut}
                  className="w-full justify-start text-sidebar-foreground hover:bg-destructive/20 hover:text-destructive transition-cyber"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  {isSidebarOpen && <span className="font-rajdhani font-semibold">DISCONNECT</span>}
                </Button>
                
                {isSidebarOpen && (
                  <div className="mt-3 p-3 bg-sidebar-accent/30 border border-primary/20 rounded-lg backdrop-blur-sm">
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4 text-secondary animate-glow-pulse" />
                      <span className="text-sm font-orbitron font-semibold text-cyber-primary">SYSTEM STATUS</span>
                    </div>
                    <p className="text-xs text-sidebar-foreground/70 mt-1 font-jetbrains">
                      &gt; All systems operational
                    </p>
                    {user?.email && (
                      <div className="mt-2 flex items-center space-x-2">
                        <Shield className="w-3 h-3 text-accent" />
                        <p className="text-xs text-sidebar-foreground/70 font-jetbrains">
                          {user.email}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-auto">
            <div className="relative min-h-full bg-gradient-subtle backdrop-blur-sm">
              {/* Content overlay with subtle pattern */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,243,255,0.03)_0%,transparent_70%)] pointer-events-none"></div>
              
              <div className="relative z-10 p-6">
                <Outlet />
              </div>
            </div>
          </div>
        </div>

        {/* AI Chatbot */}
        <TeamChatbot />
      </div>
    </ProtectedRoute>
  );
}