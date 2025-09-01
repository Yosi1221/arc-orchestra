import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Mail, Github, Linkedin, Calendar, Edit } from "lucide-react";
import { UserProfile } from "@/hooks/useUsers";

interface UserCardProps {
  user: UserProfile;
  isAdmin?: boolean;
  onEdit?: (user: UserProfile) => void;
  onRoleChange?: (userId: string, newRole: string) => void;
}

const roleColors = {
  admin: "bg-gradient-to-r from-red-600 to-pink-500 text-white",
  team_lead: "bg-gradient-to-r from-purple-600 to-violet-500 text-white",
  research_lead: "bg-gradient-to-r from-blue-600 to-indigo-500 text-white",
  hardware_lead: "bg-gradient-to-r from-orange-600 to-amber-500 text-white",
  software_dev: "bg-gradient-to-r from-green-600 to-emerald-500 text-white",
  hardware_engineer: "bg-gradient-to-r from-red-600 to-rose-500 text-white",
  member: "bg-gradient-to-r from-gray-600 to-slate-500 text-white",
};

const roleLabels = {
  admin: "Admin",
  team_lead: "Team Lead",
  research_lead: "Research Lead", 
  hardware_lead: "Hardware Lead",
  software_dev: "Software Developer",
  hardware_engineer: "Hardware Engineer",
  member: "Member",
};

export function UserCard({ user, isAdmin, onEdit, onRoleChange }: UserCardProps) {
  const primaryRole = user.roles?.[0] || 'member';
  const initials = user.display_name 
    ? user.display_name.split(' ').map(n => n[0]).join('').toUpperCase()
    : user.email.substring(0, 2).toUpperCase();

  return (
    <Card className="card-tech animate-slide-up hover:shadow-lg transition-all duration-300">
      <CardHeader className="text-center pb-3">
        <div className="flex flex-col items-center space-y-3">
          <Avatar className="w-16 h-16">
            <AvatarImage src={user.avatar_url || ""} alt={user.display_name || user.email} />
            <AvatarFallback className="text-lg bg-gradient-primary text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-2">
            <CardTitle className="text-xl">{user.display_name || user.email}</CardTitle>
            <Badge className={roleColors[primaryRole as keyof typeof roleColors]}>
              {roleLabels[primaryRole as keyof typeof roleLabels]}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Basic Info */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Email:</span>
            <span className="font-medium text-xs truncate max-w-32">{user.email}</span>
          </div>
          {user.department && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Department:</span>
              <span className="font-medium">{user.department}</span>
            </div>
          )}
          {user.year && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Year:</span>
              <span className="font-medium">{user.year}</span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Joined:</span>
            <span className="font-medium">
              {user.join_date ? new Date(user.join_date).toLocaleDateString() : 'Recently'}
            </span>
          </div>
        </div>

        {/* Skills */}
        {user.skills && user.skills.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Skills</h4>
            <div className="flex flex-wrap gap-1">
              {user.skills.slice(0, 4).map((skill) => (
                <Badge key={skill} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {user.skills.length > 4 && (
                <Badge variant="outline" className="text-xs">
                  +{user.skills.length - 4} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Bio */}
        {user.bio && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Bio</h4>
            <p className="text-xs text-muted-foreground line-clamp-2">{user.bio}</p>
          </div>
        )}

        {/* Contact Links */}
        <div className="pt-3 border-t border-border/50">
          <div className="flex items-center justify-center space-x-2">
            <Button variant="ghost" size="icon" className="w-8 h-8" asChild>
              <a href={`mailto:${user.email}`} aria-label="Send email">
                <Mail className="w-4 h-4" />
              </a>
            </Button>
            {user.github_username && (
              <Button variant="ghost" size="icon" className="w-8 h-8" asChild>
                <a 
                  href={`https://github.com/${user.github_username}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  aria-label="GitHub Profile"
                >
                  <Github className="w-4 h-4" />
                </a>
              </Button>
            )}
            {user.linkedin_username && (
              <Button variant="ghost" size="icon" className="w-8 h-8" asChild>
                <a 
                  href={`https://linkedin.com/in/${user.linkedin_username}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  aria-label="LinkedIn Profile"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </Button>
            )}
          </div>
        </div>

        {isAdmin && onEdit && (
          <Button 
            className="w-full btn-cyber" 
            size="sm"
            onClick={() => onEdit(user)}
          >
            <Edit className="w-4 h-4 mr-2" />
            Manage User
          </Button>
        )}
      </CardContent>
    </Card>
  );
}