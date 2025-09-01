import { useState } from "react";
import { Plus, Search, Filter, Users, Grid, List, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useUsers } from "@/hooks/useUsers";
import { UserCard } from "@/components/users/UserCard";
import { UserTable } from "@/components/users/UserTable";
import { UserManagementDialog } from "@/components/users/UserManagementDialog";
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
  
  const { 
    users, 
    isLoading, 
    isAdmin, 
    updateUserRole, 
    updateProfile,
    isUpdatingRole,
    isUpdatingProfile 
  } = useUsers();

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
            <Button className="btn-tech">
              <UserPlus className="w-4 h-4 mr-2" />
              Invite Member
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
        isUpdating={isUpdatingProfile || isUpdatingRole}
      />
    </div>
  );
}