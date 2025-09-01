import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface Profile {
  id?: string;
  user_id?: string;
  full_name?: string;
  student_id?: string;
  phone_number?: string;
  emergency_contact?: string;
  department?: string;
  year_level?: string;
  campus?: string;
  gpa?: number;
  graduation_year?: number;
  current_address?: string;
  permanent_address?: string;
  city?: string;
  region?: string;
  previous_robotics_experience?: string;
  programming_experience?: string;
  hardware_experience?: string;
  competition_experience?: string;
  skills?: any; // Can be array or json from database
  project_interests?: any; // Can be array or json from database  
  career_goals?: string;
  why_join_arc?: string;
  available_hours_per_week?: string;
  preferred_meeting_times?: string;
  can_attend_competitions?: boolean;
  can_work_weekends?: boolean;
  special_accommodations?: string;
  additional_info?: string;
  profile_complete?: boolean;
}

export function useProfile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
        console.error("Error fetching profile:", error);
        toast({
          title: "Error",
          description: "Failed to fetch profile data",
          variant: "destructive",
        });
        return;
      }

      setProfile(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData: Partial<Profile>) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to update your profile",
        variant: "destructive",
      });
      return false;
    }

    try {
      const updateData = {
        ...profileData,
        user_id: user.id,
        profile_complete: true,
      };

      const { data, error } = await supabase
        .from("profiles")
        .upsert(updateData, { 
          onConflict: 'user_id',
          ignoreDuplicates: false 
        })
        .select()
        .single();

      if (error) {
        console.error("Error updating profile:", error);
        toast({
          title: "Error",
          description: error.message || "Failed to update profile",
          variant: "destructive",
        });
        return false;
      }

      setProfile(data);
      toast({
        title: "Profile Updated!",
        description: "Your profile has been successfully updated.",
      });
      return true;
    } catch (error: any) {
      console.error("Error:", error);
      toast({
        title: "Error",
        description: error.message || "An unexpected error occurred",
        variant: "destructive",
      });
      return false;
    }
  };

  const isProfileComplete = () => {
    if (!profile) return false;
    
    const requiredFields = [
      'full_name',
      'student_id',
      'phone_number',
      'department',
      'year_level',
      'campus'
    ];

    return requiredFields.every(field => 
      profile[field as keyof Profile] && 
      String(profile[field as keyof Profile]).trim() !== ''
    ) && profile.profile_complete === true;
  };

  return {
    profile,
    loading,
    updateProfile,
    isProfileComplete,
    fetchProfile,
  };
}