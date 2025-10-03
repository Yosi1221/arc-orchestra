import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { AvatarUpload } from "@/components/ui/avatar-upload";
import { useAuth } from "@/hooks/useAuth";
import { User, GraduationCap, MapPin, Phone, Mail, Calendar, Plus, X } from "lucide-react";

interface MemberProfileFormProps {
  onSubmit: (data: any) => void;
  onSkip?: () => void;
  isLoading?: boolean;
}

const departments = [
  "Computer Science and Engineering",
  "Electrical and Computer Engineering", 
  "Mechanical and Industrial Engineering",
  "Chemical and Bio-Engineering",
  "Civil and Environmental Engineering",
  "Architecture and Urban Planning",
  "Applied Mathematics",
  "Applied Physics",
  "Applied Chemistry",
  "Applied Biology and Biotechnology",
  "Food Science and Applied Nutrition",
  "Natural Resource Management"
];

const yearLevels = [
  "1st Year",
  "2nd Year", 
  "3rd Year",
  "4th Year",
  "5th Year",
  "Graduate Student",
  "PhD Student"
];

const campuses = [
  "Main Campus",
  "Adama Campus",
  "Asella Campus"
];

const skillsOptions = [
  "Programming", "Python", "Java", "C++", "JavaScript", "React", "Node.js",
  "Machine Learning", "AI/ML", "Data Science", "Computer Vision", 
  "Robotics", "ROS", "Arduino", "Raspberry Pi", "Embedded Systems",
  "CAD Design", "SolidWorks", "AutoCAD", "3D Printing", "PCB Design",
  "Circuit Design", "Electronics", "Microcontrollers", "Sensors",
  "Project Management", "Team Leadership", "Research", "Technical Writing",
  "Mathematics", "Statistics", "Physics", "Control Systems"
];

export function MemberProfileForm({ onSubmit, onSkip, isLoading }: MemberProfileFormProps) {
  const { user } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    // Personal Information
    full_name: "",
    student_id: "",
    phone_number: "",
    emergency_contact: "",
    avatar_url: null as string | null,
    
    // Academic Information
    department: "",
    year_level: "", 
    campus: "",
    gpa: "",
    graduation_year: "",
    
    // Address Information
    current_address: "",
    permanent_address: "",
    city: "",
    region: "",
    
    // Robotics Background
    previous_robotics_experience: "",
    programming_experience: "",
    hardware_experience: "",
    competition_experience: "",
    
    // Skills and Interests
    skills: [] as string[],
    project_interests: [] as string[],
    career_goals: "",
    why_join_arc: "",
    
    // Availability
    available_hours_per_week: "",
    preferred_meeting_times: "",
    can_attend_competitions: false,
    can_work_weekends: false,
    
    // Additional Information
    special_accommodations: "",
    additional_info: ""
  });

  const [customSkill, setCustomSkill] = useState("");
  const [customInterest, setCustomInterest] = useState("");

  const projectInterestOptions = [
    "Autonomous Vehicles", "Robotic Arms", "Drones/UAVs", "Bipedal Robots",
    "AI and Machine Learning", "Computer Vision", "Sensor Integration",
    "IoT Systems", "Smart Buildings", "Agricultural Robotics",
    "Medical Robotics", "Educational Robotics", "Competition Robots",
    "Research Projects", "Industrial Automation"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, avatar_url: avatarUrl });
  };

  const addSkill = (skill: string) => {
    if (!formData.skills.includes(skill)) {
      setFormData({
        ...formData,
        skills: [...formData.skills, skill]
      });
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(s => s !== skill)
    });
  };

  const addCustomSkill = () => {
    if (customSkill && !formData.skills.includes(customSkill)) {
      addSkill(customSkill);
      setCustomSkill("");
    }
  };

  const addInterest = (interest: string) => {
    if (!formData.project_interests.includes(interest)) {
      setFormData({
        ...formData,
        project_interests: [...formData.project_interests, interest]
      });
    }
  };

  const removeInterest = (interest: string) => {
    setFormData({
      ...formData,
      project_interests: formData.project_interests.filter(i => i !== interest)
    });
  };

  const addCustomInterest = () => {
    if (customInterest && !formData.project_interests.includes(customInterest)) {
      addInterest(customInterest);
      setCustomInterest("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-2 sm:p-4">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <Card className="card-tech border-primary/20">
          <CardHeader className="text-center">
            <div className="flex flex-col items-center space-y-4 mb-4">
              {/* Avatar Upload */}
              {user && (
                <AvatarUpload
                  currentAvatarUrl={avatarUrl}
                  userId={user.id}
                  onAvatarChange={setAvatarUrl}
                  size="lg"
                  fallback={formData.full_name ? formData.full_name[0].toUpperCase() : 'U'}
                />
              )}
              
              <div className="flex items-center space-x-3">
                <GraduationCap className="w-8 sm:w-10 h-8 sm:h-10 text-primary" />
                <div>
                  <CardTitle className="text-2xl sm:text-3xl font-bold text-gradient">
                    Welcome to ARC
                  </CardTitle>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-2">
                    Alpha Robotics Club - ASTU
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-muted/30 rounded-lg p-3 sm:p-4">
              <p className="text-xs sm:text-sm text-muted-foreground">
                Please complete your profile to join our robotics community. 
                This information helps us match you with suitable projects and teams.
              </p>
            </div>
          </CardHeader>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <Card className="card-tech">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5 text-primary" />
                <span>Personal Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="full_name">Full Name *</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student_id">Student ID *</Label>
                  <Input
                    id="student_id"
                    value={formData.student_id}
                    onChange={(e) => setFormData({...formData, student_id: e.target.value})}
                    placeholder="e.g., ASTU/CSE/2023/001"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone_number">Phone Number *</Label>
                  <Input
                    id="phone_number"
                    value={formData.phone_number}
                    onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                    placeholder="+251-xxx-xxx-xxx"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergency_contact">Emergency Contact</Label>
                  <Input
                    id="emergency_contact"
                    value={formData.emergency_contact}
                    onChange={(e) => setFormData({...formData, emergency_contact: e.target.value})}
                    placeholder="Emergency contact number"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Academic Information */}
          <Card className="card-tech">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <GraduationCap className="w-5 h-5 text-primary" />
                <span>Academic Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="department">Department/School *</Label>
                  <Select 
                    value={formData.department} 
                    onValueChange={(value) => setFormData({...formData, department: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="year_level">Year Level *</Label>
                  <Select 
                    value={formData.year_level} 
                    onValueChange={(value) => setFormData({...formData, year_level: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your year" />
                    </SelectTrigger>
                    <SelectContent>
                      {yearLevels.map((year) => (
                        <SelectItem key={year} value={year}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="campus">Campus *</Label>
                  <Select 
                    value={formData.campus} 
                    onValueChange={(value) => setFormData({...formData, campus: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your campus" />
                    </SelectTrigger>
                    <SelectContent>
                      {campuses.map((campus) => (
                        <SelectItem key={campus} value={campus}>{campus}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gpa">Current GPA</Label>
                  <Input
                    id="gpa"
                    value={formData.gpa}
                    onChange={(e) => setFormData({...formData, gpa: e.target.value})}
                    placeholder="e.g., 3.75"
                    type="number"
                    step="0.01"
                    min="0"
                    max="4.0"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="graduation_year">Expected Graduation Year</Label>
                  <Input
                    id="graduation_year"
                    value={formData.graduation_year}
                    onChange={(e) => setFormData({...formData, graduation_year: e.target.value})}
                    placeholder="e.g., 2027"
                    type="number"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Skills and Experience */}
          <Card className="card-tech">
            <CardHeader>
              <CardTitle>Skills & Experience</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Skills Selection */}
              <div className="space-y-3">
                <Label>Technical Skills</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {skillsOptions.map((skill) => (
                    <Button
                      key={skill}
                      type="button"
                      variant={formData.skills.includes(skill) ? "default" : "outline"}
                      size="sm"
                      onClick={() => formData.skills.includes(skill) ? removeSkill(skill) : addSkill(skill)}
                      className="h-8 text-xs"
                    >
                      {skill}
                    </Button>
                  ))}
                </div>
                
                {/* Custom Skill Input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Add custom skill"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addCustomSkill()}
                  />
                  <Button type="button" onClick={addCustomSkill}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Selected Skills */}
                {formData.skills.length > 0 && (
                  <div className="space-y-2">
                    <Label>Selected Skills:</Label>
                    <div className="flex flex-wrap gap-2">
                      {formData.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="flex items-center gap-1">
                          {skill}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => removeSkill(skill)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Experience Questions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="programming_experience">Programming Experience</Label>
                  <Textarea
                    id="programming_experience"
                    value={formData.programming_experience}
                    onChange={(e) => setFormData({...formData, programming_experience: e.target.value})}
                    placeholder="Describe your programming background..."
                    className="min-h-[80px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hardware_experience">Hardware/Electronics Experience</Label>
                  <Textarea
                    id="hardware_experience"
                    value={formData.hardware_experience}
                    onChange={(e) => setFormData({...formData, hardware_experience: e.target.value})}
                    placeholder="Describe your hardware experience..."
                    className="min-h-[80px]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="previous_robotics_experience">Previous Robotics Experience</Label>
                <Textarea
                  id="previous_robotics_experience"
                  value={formData.previous_robotics_experience}
                  onChange={(e) => setFormData({...formData, previous_robotics_experience: e.target.value})}
                  placeholder="Tell us about any robotics projects, competitions, or courses you've been involved in..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Project Interests */}
          <Card className="card-tech">
            <CardHeader>
              <CardTitle>Project Interests</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <Label>What types of robotics projects interest you?</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {projectInterestOptions.map((interest) => (
                    <Button
                      key={interest}
                      type="button"
                      variant={formData.project_interests.includes(interest) ? "default" : "outline"}
                      size="sm"
                      onClick={() => formData.project_interests.includes(interest) ? removeInterest(interest) : addInterest(interest)}
                      className="h-8 text-xs"
                    >
                      {interest}
                    </Button>
                  ))}
                </div>

                {/* Custom Interest Input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Add custom project interest"
                    value={customInterest}
                    onChange={(e) => setCustomInterest(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addCustomInterest()}
                  />
                  <Button type="button" onClick={addCustomInterest}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Selected Interests */}
                {formData.project_interests.length > 0 && (
                  <div className="space-y-2">
                    <Label>Selected Interests:</Label>
                    <div className="flex flex-wrap gap-2">
                      {formData.project_interests.map((interest) => (
                        <Badge key={interest} variant="secondary" className="flex items-center gap-1">
                          {interest}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => removeInterest(interest)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="career_goals">Career Goals & Aspirations</Label>
                  <Textarea
                    id="career_goals"
                    value={formData.career_goals}
                    onChange={(e) => setFormData({...formData, career_goals: e.target.value})}
                    placeholder="What are your career aspirations? How does robotics fit into your future plans?"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="why_join_arc">Why do you want to join ARC?</Label>
                  <Textarea
                    id="why_join_arc"
                    value={formData.why_join_arc}
                    onChange={(e) => setFormData({...formData, why_join_arc: e.target.value})}
                    placeholder="What motivates you to join the Alpha Robotics Club?"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Availability */}
          <Card className="card-tech">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span>Availability & Commitment</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="available_hours_per_week">Available Hours Per Week</Label>
                  <Select 
                    value={formData.available_hours_per_week} 
                    onValueChange={(value) => setFormData({...formData, available_hours_per_week: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select hours" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-3">1-3 hours</SelectItem>
                      <SelectItem value="4-6">4-6 hours</SelectItem>
                      <SelectItem value="7-10">7-10 hours</SelectItem>
                      <SelectItem value="10+">10+ hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="preferred_meeting_times">Preferred Meeting Times</Label>
                  <Input
                    id="preferred_meeting_times"
                    value={formData.preferred_meeting_times}
                    onChange={(e) => setFormData({...formData, preferred_meeting_times: e.target.value})}
                    placeholder="e.g., Weekday evenings, Weekend mornings"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="can_attend_competitions"
                    checked={formData.can_attend_competitions}
                    onCheckedChange={(checked) => setFormData({...formData, can_attend_competitions: !!checked})}
                  />
                  <Label htmlFor="can_attend_competitions">
                    I am available to participate in robotics competitions
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="can_work_weekends"
                    checked={formData.can_work_weekends}
                    onCheckedChange={(checked) => setFormData({...formData, can_work_weekends: !!checked})}
                  />
                  <Label htmlFor="can_work_weekends">
                    I am available to work on weekends when needed
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card className="card-tech">
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="special_accommodations">Special Accommodations</Label>
                <Textarea
                  id="special_accommodations"
                  value={formData.special_accommodations}
                  onChange={(e) => setFormData({...formData, special_accommodations: e.target.value})}
                  placeholder="Any accommodations needed for accessibility, religious observances, etc."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="additional_info">Anything else you'd like us to know?</Label>
                <Textarea
                  id="additional_info"
                  value={formData.additional_info}
                  onChange={(e) => setFormData({...formData, additional_info: e.target.value})}
                  placeholder="Share any additional information that might be relevant..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit Buttons */}
          <Card className="card-tech border-primary/20">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                {onSkip && (
                  <Button type="button" variant="outline" onClick={onSkip} className="flex-1 sm:flex-none">
                    Skip for Now
                  </Button>
                )}
                <Button 
                  type="submit" 
                  className="btn-tech flex-1 sm:flex-none min-w-48"
                  disabled={isLoading}
                >
                  {isLoading ? 'Submitting...' : 'Complete Profile'}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground text-center mt-3">
                * Required fields. You can update this information later in your profile settings.
              </p>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}