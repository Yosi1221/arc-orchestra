import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, Settings, UserPlus, FileText, Calendar, 
  BarChart3, Shield, Database, Mail, Download,
  Activity, TrendingUp, Clock, AlertTriangle
} from "lucide-react";

interface AdminDashboardProps {
  userStats: {
    totalUsers: number;
    activeUsers: number;
    pendingApprovals: number;
    newThisWeek: number;
  };
  onInviteUser: () => void;
  onManageUsers: () => void;
  onViewReports: () => void;
  onManageProjects: () => void;
  onSystemSettings: () => void;
  onBackupData: () => void;
  onSendAnnouncement: () => void;
}

export function AdminDashboard({
  userStats,
  onInviteUser,
  onManageUsers, 
  onViewReports,
  onManageProjects,
  onSystemSettings,
  onBackupData,
  onSendAnnouncement
}: AdminDashboardProps) {
  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <Card className="card-tech border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-primary" />
              <div>
                <CardTitle className="text-2xl text-gradient">Admin Dashboard</CardTitle>
                <p className="text-muted-foreground">Alpha Robotics Club Management Panel</p>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-red-600 to-pink-500 text-white px-4 py-2">
              Administrator
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="card-tech">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold">{userStats.totalUsers}</p>
                <p className="text-xs text-green-600">+{userStats.newThisWeek} this week</p>
              </div>
              <Users className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-tech">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Members</p>
                <p className="text-2xl font-bold">{userStats.activeUsers}</p>
                <p className="text-xs text-muted-foreground">Last 30 days</p>
              </div>
              <Activity className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-tech">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Approvals</p>
                <p className="text-2xl font-bold text-orange-600">{userStats.pendingApprovals}</p>
                <p className="text-xs text-muted-foreground">Awaiting review</p>
              </div>
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-tech">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Growth Rate</p>
                <p className="text-2xl font-bold text-green-600">+15%</p>
                <p className="text-xs text-muted-foreground">This semester</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="card-tech">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Button onClick={onInviteUser} className="btn-tech h-12 flex-col space-y-1">
              <UserPlus className="w-5 h-5" />
              <span className="text-sm">Invite Member</span>
            </Button>
            
            <Button onClick={onManageUsers} className="btn-cyber h-12 flex-col space-y-1">
              <Users className="w-5 h-5" />
              <span className="text-sm">Manage Users</span>
            </Button>
            
            <Button onClick={onSendAnnouncement} className="btn-tech h-12 flex-col space-y-1">
              <Mail className="w-5 h-5" />
              <span className="text-sm">Send Announcement</span>
            </Button>
            
            <Button onClick={onViewReports} variant="outline" className="h-12 flex-col space-y-1">
              <BarChart3 className="w-5 h-5" />
              <span className="text-sm">View Reports</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Management Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Management */}
        <Card className="card-tech">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>User Management</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={onManageUsers} variant="outline" className="w-full justify-start">
              <Users className="w-4 h-4 mr-2" />
              Manage All Users
            </Button>
            <Button onClick={onInviteUser} variant="outline" className="w-full justify-start">
              <UserPlus className="w-4 h-4 mr-2" />
              Invite New Members
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <FileText className="w-4 h-4 mr-2" />
              Review Applications
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Shield className="w-4 h-4 mr-2" />
              Manage Permissions
            </Button>
          </CardContent>
        </Card>

        {/* Project Management */}
        <Card className="card-tech">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5" />
              <span>Project Management</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={onManageProjects} variant="outline" className="w-full justify-start">
              <FileText className="w-4 h-4 mr-2" />
              Manage Projects
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Calendar className="w-4 h-4 mr-2" />
              Project Timeline
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <TrendingUp className="w-4 h-4 mr-2" />
              Progress Reports
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Users className="w-4 h-4 mr-2" />
              Team Assignments
            </Button>
          </CardContent>
        </Card>

        {/* Analytics & Reports */}
        <Card className="card-tech">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Analytics & Reports</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={onViewReports} variant="outline" className="w-full justify-start">
              <BarChart3 className="w-4 h-4 mr-2" />
              Member Analytics
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Activity className="w-4 h-4 mr-2" />
              Activity Reports
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <TrendingUp className="w-4 h-4 mr-2" />
              Growth Metrics
            </Button>
            <Button onClick={onBackupData} variant="outline" className="w-full justify-start">
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </CardContent>
        </Card>

        {/* System Administration */}
        <Card className="card-tech">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>System Administration</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={onSystemSettings} variant="outline" className="w-full justify-start">
              <Settings className="w-4 h-4 mr-2" />
              System Settings
            </Button>
            <Button onClick={onBackupData} variant="outline" className="w-full justify-start">
              <Database className="w-4 h-4 mr-2" />
              Database Backup
            </Button>
            <Button onClick={onSendAnnouncement} variant="outline" className="w-full justify-start">
              <Mail className="w-4 h-4 mr-2" />
              Mass Communications
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Security Audit
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="card-tech">
        <CardHeader>
          <CardTitle>Recent Administrative Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <UserPlus className="w-4 h-4 text-green-600" />
                <span className="text-sm">New member John Doe approved</span>
              </div>
              <span className="text-xs text-muted-foreground">2 hours ago</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <FileText className="w-4 h-4 text-blue-600" />
                <span className="text-sm">Project "Autonomous Rover" updated</span>
              </div>
              <span className="text-xs text-muted-foreground">5 hours ago</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-purple-600" />
                <span className="text-sm">Announcement sent to all members</span>
              </div>
              <span className="text-xs text-muted-foreground">1 day ago</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}