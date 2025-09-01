import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Mail, Github, Linkedin, Edit, ExternalLink } from "lucide-react";
import { UserProfile } from "@/hooks/useUsers";

interface UserTableProps {
  users: UserProfile[];
  isAdmin?: boolean;
  onEdit?: (user: UserProfile) => void;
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

export function UserTable({ users, isAdmin, onEdit }: UserTableProps) {
  return (
    <div className="rounded-md border border-border/50 bg-card/30 backdrop-blur-sm">
      <Table>
        <TableHeader>
          <TableRow className="border-border/50">
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Skills</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead>Contact</TableHead>
            {isAdmin && <TableHead>Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => {
            const primaryRole = user.roles?.[0] || 'member';
            const initials = user.display_name 
              ? user.display_name.split(' ').map(n => n[0]).join('').toUpperCase()
              : user.email.substring(0, 2).toUpperCase();

            return (
              <TableRow key={user.id} className="border-border/50">
                <TableCell>
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={user.avatar_url || ""} alt={user.display_name || user.email} />
                      <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{user.display_name || 'New User'}</div>
                      <div className="text-sm text-muted-foreground truncate max-w-48">
                        {user.email}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={roleColors[primaryRole as keyof typeof roleColors]}>
                    {roleLabels[primaryRole as keyof typeof roleLabels]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm">{user.department || '-'}</span>
                  {user.year && (
                    <div className="text-xs text-muted-foreground">{user.year}</div>
                  )}
                </TableCell>
                <TableCell>
                  {user.skills && user.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-1 max-w-48">
                      {user.skills.slice(0, 2).map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {user.skills.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{user.skills.length - 2}
                        </Badge>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="text-sm">
                  {user.join_date ? new Date(user.join_date).toLocaleDateString() : 'Recently'}
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-1">
                    <Button variant="ghost" size="icon" className="w-8 h-8" asChild>
                      <a href={`mailto:${user.email}`} aria-label="Send email">
                        <Mail className="w-3 h-3" />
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
                          <Github className="w-3 h-3" />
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
                          <Linkedin className="w-3 h-3" />
                        </a>
                      </Button>
                    )}
                  </div>
                </TableCell>
                {isAdmin && onEdit && (
                  <TableCell>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => onEdit(user)}
                      className="h-8"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Manage
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}