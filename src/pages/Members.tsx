import React, { useState, useEffect } from "react";
import { useUsers } from "@/hooks/useUsers";
import { useAuth } from "@/hooks/useAuth";
import { MemberProfileForm } from "@/components/forms/MemberProfileForm";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { UserCard } from "@/components/users/UserCard";
import { UserTable } from "@/components/users/UserTable";
import { UserManagementDialog } from "@/components/users/UserManagementDialog";
import { Plus, Search, Filter, Users, Grid, List, UserPlus, Settings, User, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { exportStudentsToExcel } from "@/utils/exportUtils";
import type { UserProfile } from "@/hooks/useUsers";

const roleLabels = {
  admin: "Admin",
  team_lead: "Team Lead",
  research_lead: "Research Lead", 
  hardware_lead: "Hardware Lead",
  software_dev: "Software Developer",
  hardware_engineer: "Hardware Engineer",
  member: "Member",
};

export default function Members() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showManagementDialog, setShowManagementDialog] = useState(false);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [showAdminActions, setShowAdminActions] = useState(false);
  
  const { user } = useAuth();
  const { 
    users, 
    isLoading, 
    isAdmin,
    currentUserRole,
    updateUserRole, 
    updateProfile,
    deleteUser,
    isUpdatingRole,
    isUpdatingProfile,
    isDeletingUser,
    exportToExcel
  } = useUsers();

  // Handle Excel export
  const handleExportToExcel = () => {
    const completedUsers = exportToExcel();
    if (completedUsers) {
      exportStudentsToExcel(completedUsers);
      toast({
        title: "Export Successful",
        description: `Exported ${completedUsers.length} completed student profiles to Excel`,
      });
    }
  };

  // Check if current user needs to complete profile
  const currentUserProfile = users.find(u => u.user_id === user?.id);
  const needsProfileCompletion = currentUserProfile && !currentUserProfile.display_name && !showProfileForm;

  // Show profile form for new members
  useEffect(() => {
    if (needsProfileCompletion && !isAdmin) {
      setShowProfileForm(true);
    }
  }, [needsProfileCompletion, isAdmin]);

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      (user.display_name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.department?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.skills?.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase())));
    
    const primaryRole = user.roles?.[0] || 'member';
    const matchesRole = filterRole === "all" || primaryRole === filterRole;
    return matchesSearch && matchesRole;
  });

  const handleEditUser = (user: UserProfile) => {
    setSelectedUser(user);
    setShowManagementDialog(true);
  };

  const handleProfileSubmit = async (profileData: any) => {
    if (!user?.id) return;
    
    try {
      // Update profile with comprehensive data
      await updateProfile({
        user_id: user.id,
        display_name: profileData.full_name,
        department: profileData.department,
        year: profileData.year_level,
        bio: `${profileData.why_join_arc}\n\nCareer Goals: ${profileData.career_goals}`,
        skills: profileData.skills,
        // Store additional data in bio or create separate fields
      });
      
      setShowProfileForm(false);
      toast({
        title: "Profile Completed!",
        description: "Welcome to Alpha Robotics Club! Your profile has been saved.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAdminActions = {
    onInviteUser: () => {
      toast({
        title: "Invite Feature",
        description: "User invitation system will be implemented here.",
      });
    },
    onManageUsers: () => setViewMode('table'),
    onViewReports: () => {
      toast({
        title: "Reports",
        description: "Analytics and reporting dashboard coming soon.",
      });
    },
    onManageProjects: () => {
      toast({
        title: "Project Management",
        description: "Redirecting to project management system.",
      });
    },
    onSystemSettings: () => {
      toast({
        title: "System Settings",
        description: "System configuration panel coming soon.",
      });
    },
    onBackupData: () => {
      toast({
        title: "Data Backup",
        description: "Data backup and export functionality coming soon.",
      });
    },
    onSendAnnouncement: () => {
      toast({
        title: "Announcements",
        description: "Mass communication system coming soon.",
      });
    },
  };

  // Show profile completion form for new members
  if (showProfileForm && !isAdmin) {
    return (
      <MemberProfileForm
        onSubmit={handleProfileSubmit}
        onSkip={() => setShowProfileForm(false)}
        isLoading={isUpdatingProfile}
      />
    );
  }

  // Show admin dashboard for admins
  if (isAdmin && showAdminActions) {
    return (
      <div className="p-6 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <Button variant="outline" onClick={() => setShowAdminActions(false)}>
            ← Back to Members
          </Button>
        </div>
        <AdminDashboard
          userStats={{
            totalUsers: users.length,
            activeUsers: users.length, // TODO: Calculate based on activity
            pendingApprovals: 0, // TODO: Calculate pending applications
            newThisWeek: 2, // TODO: Calculate from join dates
          }}
          {...handleAdminActions}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <Users className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-gradient">Team Members</h1>
              <p className="text-muted-foreground mt-1">
                {isAdmin ? 'Manage team roster and member permissions' : 'View team members and contact information'}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-muted/50 rounded-lg p-1">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="h-8 px-3"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('table')}
              className="h-8 px-3"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
          {isAdmin && (
            <>
              <Button className="btn-tech" onClick={() => setShowAdminActions(true)}>
                <Settings className="w-4 h-4 mr-2" />
                Admin Panel
              </Button>
              <Button className="btn-success" onClick={handleExportToExcel}>
                <Download className="w-4 h-4 mr-2" />
                Export to Excel
              </Button>
              <Button className="btn-cyber">
                <UserPlus className="w-4 h-4 mr-2" />
                Invite Member
              </Button>
            </>
          )}
          {!isAdmin && currentUserProfile && !currentUserProfile.display_name && (
            <Button className="btn-tech" onClick={() => setShowProfileForm(true)}>
              <User className="w-4 h-4 mr-2" />
              Complete Profile
            </Button>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="card-tech">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input 
                placeholder="Search users by name, email, department, or skills..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="btn-cyber">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <select 
                className="px-3 py-2 border border-border rounded-md bg-background text-sm"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="team_lead">Team Lead</option>
                <option value="research_lead">Research Lead</option>
                <option value="hardware_lead">Hardware Lead</option>
                <option value="software_dev">Software Developer</option>
                <option value="hardware_engineer">Hardware Engineer</option>
                <option value="member">Member</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="card-tech">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold">{users.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-tech">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Badge className="bg-gradient-to-r from-red-600 to-pink-500 text-white">
                Admin
              </Badge>
              <div>
                <p className="text-sm text-muted-foreground">Admins</p>
                <p className="text-2xl font-bold">
                  {users.filter(u => u.roles.includes('admin')).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-tech">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Badge className="bg-gradient-to-r from-purple-600 to-violet-500 text-white">
                Leads
              </Badge>
              <div>
                <p className="text-sm text-muted-foreground">Team Leads</p>
                <p className="text-2xl font-bold">
                  {users.filter(u => 
                    u.roles.some(role => role.includes('lead'))
                  ).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-tech">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Badge className="bg-gradient-to-r from-green-600 to-emerald-500 text-white">
                Active
              </Badge>
              <div>
                <p className="text-sm text-muted-foreground">Active This Month</p>
                <p className="text-2xl font-bold">{users.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Loading State */}
      {isLoading && (
        <Card className="card-tech">
          <CardContent className="p-12 text-center">
            <div className="animate-pulse">
              <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium">Loading members...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Members Display */}
      {!isLoading && (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredUsers.map((user, index) => (
                <UserCard
                  key={user.id}
                  user={user}
                  isAdmin={isAdmin}
                  onEdit={handleEditUser}
                  onRoleChange={updateUserRole}
                />
              ))}
            </div>
          ) : (
            <UserTable
              users={filteredUsers}
              isAdmin={isAdmin}
              onEdit={handleEditUser}
            />
          )}

          {/* Empty State */}
          {filteredUsers.length === 0 && (
            <Card className="card-tech">
              <CardContent className="p-12 text-center">
                <div className="text-muted-foreground">
                  <Search className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-lg font-medium">No members found</p>
                  <p className="text-sm">Try adjusting your search criteria.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* User Management Dialog */}
      <UserManagementDialog
        user={selectedUser}
        isOpen={showManagementDialog}
        onClose={() => {
          setShowManagementDialog(false);
          setSelectedUser(null);
        }}
        onUpdateProfile={updateProfile}
        onUpdateRole={updateUserRole}
        onDeleteUser={isAdmin ? deleteUser : undefined}
        isUpdating={isUpdatingProfile || isUpdatingRole || isDeletingUser}
      />
    </div>
  );
}