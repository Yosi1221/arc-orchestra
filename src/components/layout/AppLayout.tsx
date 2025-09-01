import { useState, useEffect } from "react";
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
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useProfile } from "@/hooks/useProfile";

const navigationItems = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Projects", href: "/projects", icon: FolderOpen },
  { name: "Tasks", href: "/tasks", icon: ListTodo },
  { name: "Members", href: "/members", icon: Users },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Announcements", href: "/announcements", icon: MessageSquare },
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
        title: "Signed out",
        description: "You've been signed out successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar */}
      <aside className={cn(
        "flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300",
        isSidebarOpen ? "w-64" : "w-16"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
          {isSidebarOpen && (
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-center w-8 h-8 bg-gradient-primary rounded-lg animate-glow-pulse">
                <Bot className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gradient">ARC</h1>
                <p className="text-xs text-sidebar-foreground/70">Alpha Robotics Club</p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2">
          <ul className="space-y-1">
            {navigationItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <li key={item.name}>
                  <NavLink
                    to={item.href}
                    className={cn(
                      "flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                      isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-glow"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <item.icon className={cn("w-5 h-5", isActive && "animate-glow-pulse")} />
                    {isSidebarOpen && (
                      <span className="font-medium">{item.name}</span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        {isSidebarOpen && (
          <div className="p-4 border-t border-sidebar-border">
            <Button
              variant="ghost"
              className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
              onClick={() => navigate('/settings')}
            >
              <Settings className="w-5 h-5 mr-3" />
              Settings
            </Button>
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent mt-2"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </Button>
            <div className="mt-3 p-3 bg-sidebar-accent/50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-secondary" />
                <span className="text-sm font-medium text-sidebar-foreground">System Status</span>
              </div>
              <p className="text-xs text-sidebar-foreground/70 mt-1">All systems operational</p>
              {user?.email && (
                <p className="text-xs text-sidebar-foreground/70 mt-1">
                  Signed in as {user.email}
                </p>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
    </ProtectedRoute>
  );
}