import { useState } from "react";
import { Plus, Search, Filter, Mail, Github, Linkedin, MapPin, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const members = [
  {
    id: 1,
    name: "Alex Chen",
    role: "Team Lead",
    email: "alex.chen@arc.edu",
    avatar: "AC",
    department: "Computer Science",
    year: "Senior",
    skills: ["Leadership", "AI/ML", "Python", "ROS"],
    projects: ["Autonomous Rover", "AI Vision System"],
    joinDate: "Sep 2022",
    github: "alexchen",
    linkedin: "alex-chen-robotics"
  },
  {
    id: 2,
    name: "Maya Patel",
    role: "Software Developer",
    email: "maya.patel@arc.edu", 
    avatar: "MP",
    department: "Computer Engineering",
    year: "Junior",
    skills: ["C++", "Python", "Computer Vision", "OpenCV"],
    projects: ["Autonomous Rover", "Bipedal Walking Robot"],
    joinDate: "Jan 2023",
    github: "mayapatel",
    linkedin: "maya-patel-dev"
  },
  {
    id: 3,
    name: "Jake Wilson",
    role: "Hardware Engineer",
    email: "jake.wilson@arc.edu",
    avatar: "JW", 
    department: "Mechanical Engineering",
    year: "Senior",
    skills: ["CAD Design", "3D Printing", "Electronics", "Arduino"],
    projects: ["Autonomous Rover", "Robotic Arm V2"],
    joinDate: "Aug 2022",
    github: "jakewilson",
    linkedin: "jake-wilson-mech"
  },
  {
    id: 4,
    name: "Sarah Kim",
    role: "Research Lead",
    email: "sarah.kim@arc.edu",
    avatar: "SK",
    department: "Computer Science", 
    year: "Graduate",
    skills: ["Machine Learning", "TensorFlow", "Research", "Technical Writing"],
    projects: ["AI Vision System", "Drone Swarm Communication"],
    joinDate: "Sep 2021",
    github: "sarahkim",
    linkedin: "sarah-kim-research"
  },
  {
    id: 5,
    name: "Mike Johnson", 
    role: "Hardware Lead",
    email: "mike.johnson@arc.edu",
    avatar: "MJ",
    department: "Electrical Engineering",
    year: "Senior", 
    skills: ["Circuit Design", "PCB Design", "Embedded Systems", "Soldering"],
    projects: ["Robotic Arm V2", "Smart Workshop Assistant"],
    joinDate: "Jan 2022",
    github: "mikejohnson",
    linkedin: "mike-johnson-ee"
  },
  {
    id: 6,
    name: "Dev Sharma",
    role: "Software Developer", 
    email: "dev.sharma@arc.edu",
    avatar: "DS",
    department: "Computer Science",
    year: "Sophomore",
    skills: ["JavaScript", "React", "Node.js", "Database Design"],
    projects: ["AI Vision System", "Smart Workshop Assistant"],
    joinDate: "Sep 2023",
    github: "devsharma",
    linkedin: "dev-sharma-cs"
  }
];

const roleColors = {
  "Team Lead": "bg-gradient-to-r from-purple-600 to-violet-500 text-white",
  "Research Lead": "bg-gradient-to-r from-blue-600 to-indigo-500 text-white",
  "Hardware Lead": "bg-gradient-to-r from-orange-600 to-amber-500 text-white",
  "Software Developer": "bg-gradient-to-r from-green-600 to-emerald-500 text-white",
  "Hardware Engineer": "bg-gradient-to-r from-red-600 to-rose-500 text-white"
};

export default function Members() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  const filteredMembers = members.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesRole = filterRole === "all" || member.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient">Team Members</h1>
          <p className="text-muted-foreground mt-1">Manage team roster and member information</p>
        </div>
        <Button className="btn-tech">
          <Plus className="w-4 h-4 mr-2" />
          Add Member
        </Button>
      </div>

      {/* Search and Filters */}
      <Card className="card-tech">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input 
                placeholder="Search members by name, department, or skills..." 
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
                <option value="Team Lead">Team Lead</option>
                <option value="Research Lead">Research Lead</option>
                <option value="Hardware Lead">Hardware Lead</option>
                <option value="Software Developer">Software Developer</option>
                <option value="Hardware Engineer">Hardware Engineer</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Members Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredMembers.map((member, index) => (
          <Card key={member.id} className="card-tech animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
            <CardHeader className="text-center pb-3">
              <div className="flex flex-col items-center space-y-3">
                <Avatar className="w-16 h-16">
                  <AvatarImage src="" alt={member.name} />
                  <AvatarFallback className="text-lg bg-gradient-primary text-primary-foreground">
                    {member.avatar}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <CardTitle className="text-xl">{member.name}</CardTitle>
                  <Badge className={roleColors[member.role as keyof typeof roleColors]}>
                    {member.role}
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Basic Info */}
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Department:</span>
                  <span className="font-medium">{member.department}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Year:</span>
                  <span className="font-medium">{member.year}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Joined:</span>
                  <span className="font-medium">{member.joinDate}</span>
                </div>
              </div>

              {/* Skills */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">Skills</h4>
                <div className="flex flex-wrap gap-1">
                  {member.skills.map((skill) => (
                    <Badge key={skill} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Active Projects */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">Active Projects</h4>
                <div className="space-y-1">
                  {member.projects.map((project) => (
                    <div key={project} className="text-xs bg-muted/50 px-2 py-1 rounded">
                      {project}
                    </div>
                  ))}
                </div>
              </div>

              {/* Contact */}
              <div className="pt-3 border-t border-border/50">
                <div className="flex items-center justify-center space-x-3">
                  <Button variant="ghost" size="icon" className="w-8 h-8">
                    <Mail className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="w-8 h-8">
                    <Github className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="w-8 h-8">
                    <Linkedin className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <Button className="w-full btn-cyber" size="sm">
                View Profile
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredMembers.length === 0 && (
        <Card className="card-tech">
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <Search className="w-12 h-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No members found</p>
              <p className="text-sm">Try adjusting your search criteria or add new members.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}