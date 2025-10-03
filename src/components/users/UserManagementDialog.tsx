import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AvatarUpload } from "@/components/ui/avatar-upload";
import { UserProfile } from "@/hooks/useUsers";
import { X } from "lucide-react";

interface UserManagementDialogProps {
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
  onUpdateRole: (userId: string, newRole: string) => void;
  isUpdating?: boolean;
}

const roleOptions = [
  { value: 'admin', label: 'Admin' },
  { value: 'team_lead', label: 'Team Lead' },
  { value: 'research_lead', label: 'Research Lead' },
  { value: 'hardware_lead', label: 'Hardware Lead' },
  { value: 'software_dev', label: 'Software Developer' },
  { value: 'hardware_engineer', label: 'Hardware Engineer' },
  { value: 'member', label: 'Member' },
];

const departmentOptions = [
  'Computer Science',
  'Computer Engineering', 
  'Mechanical Engineering',
  'Electrical Engineering',
  'Robotics Engineering',
  'Data Science',
  'Mathematics',
  'Physics',
];

const yearOptions = [
  'Freshman',
  'Sophomore', 
  'Junior',
  'Senior',
  'Graduate',
  'PhD',
];

export function UserManagementDialog({ 
  user, 
  isOpen, 
  onClose, 
  onUpdateProfile, 
  onUpdateRole, 
  isUpdating 
}: UserManagementDialogProps) {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatar_url || null);
  const [formData, setFormData] = useState({
    display_name: user?.display_name || '',
    department: user?.department || '',
    year: user?.year || '',
    bio: user?.bio || '',
    github_username: user?.github_username || '',
    linkedin_username: user?.linkedin_username || '',
    skills: user?.skills?.join(', ') || '',
    role: user?.roles?.[0] || 'member',
  });

  const handleSave = () => {
    if (!user) return;

    // Update profile
    const skillsArray = formData.skills 
      ? formData.skills.split(',').map(s => s.trim()).filter(s => s.length > 0)
      : [];

    onUpdateProfile({
      user_id: user.user_id,
      display_name: formData.display_name || null,
      department: formData.department || null,
      year: formData.year || null,
      bio: formData.bio || null,
      github_username: formData.github_username || null,
      linkedin_username: formData.linkedin_username || null,
      skills: skillsArray.length > 0 ? skillsArray : null,
    });

    // Update role if changed
    if (formData.role !== user.roles?.[0]) {
      onUpdateRole(user.user_id, formData.role);
    }

    onClose();
  };

  if (!user) return null;

  const initials = user.display_name 
    ? user.display_name.split(' ').map(n => n[0]).join('').toUpperCase()
    : user.email.substring(0, 2).toUpperCase();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage User</DialogTitle>
        </DialogHeader>

        {/* Avatar Upload Section */}
        <div className="flex flex-col items-center py-4 border-b">
          <AvatarUpload
            currentAvatarUrl={avatarUrl}
            userId={user.user_id}
            onAvatarChange={setAvatarUrl}
            size="lg"
            fallback={initials}
          />
          <div className="text-center mt-3">
            <p className="font-semibold">{user.display_name || user.email}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Role Management */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Role & Permissions</Label>
            <Select 
              value={formData.role} 
              onValueChange={(value) => setFormData({ ...formData, role: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roleOptions.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Profile Information */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Profile Information</Label>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="display_name">Display Name</Label>
                <Input
                  id="display_name"
                  value={formData.display_name}
                  onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                  placeholder="Enter display name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select 
                  value={formData.department} 
                  onValueChange={(value) => setFormData({ ...formData, department: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departmentOptions.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="year">Academic Year</Label>
                <Select 
                  value={formData.year} 
                  onValueChange={(value) => setFormData({ ...formData, year: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {yearOptions.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="skills">Skills (comma-separated)</Label>
                <Input
                  id="skills"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  placeholder="Python, JavaScript, ROS, etc."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="github">GitHub Username</Label>
                <Input
                  id="github"
                  value={formData.github_username}
                  onChange={(e) => setFormData({ ...formData, github_username: e.target.value })}
                  placeholder="github-username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn Username</Label>
                <Input
                  id="linkedin"
                  value={formData.linkedin_username}
                  onChange={(e) => setFormData({ ...formData, linkedin_username: e.target.value })}
                  placeholder="linkedin-username"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Tell us about this user..."
                className="min-h-[100px]"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isUpdating} className="btn-tech">
            {isUpdating ? 'Updating...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}