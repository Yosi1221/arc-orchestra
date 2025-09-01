import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from '@/hooks/use-toast';

export interface UserProfile {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  department: string | null;
  year: string | null;
  bio: string | null;
  github_username: string | null;
  linkedin_username: string | null;
  skills: string[] | null;
  join_date: string | null;
  created_at: string;
  updated_at: string;
  roles: string[];
  email: string;
  // Additional profile fields
  full_name: string | null;
  student_id: string | null;
  phone_number: string | null;
  emergency_contact: string | null;
  year_level: string | null;
  campus: string | null;
  gpa: number | null;
  graduation_year: number | null;
  current_address: string | null;
  permanent_address: string | null;
  city: string | null;
  region: string | null;
  previous_robotics_experience: string | null;
  programming_experience: string | null;
  hardware_experience: string | null;
  competition_experience: string | null;
  career_goals: string | null;
  why_join_arc: string | null;
  available_hours_per_week: string | null;
  preferred_meeting_times: string | null;
  can_attend_competitions: boolean | null;
  can_work_weekends: boolean | null;
  special_accommodations: string | null;
  additional_info: string | null;
  profile_complete: boolean | null;
}

export function useUsers() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: users = [], isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      // Get all profiles first
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*');

      if (profilesError) throw profilesError;

      if (!profiles || profiles.length === 0) {
        return [];
      }

      // Get roles for each user
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (rolesError) throw rolesError;

      // Filter data based on profile completion status for admin access
      const combinedUsers: UserProfile[] = profiles.map(profile => {
        const roles = userRoles?.filter(ur => ur.user_id === profile.user_id).map(ur => ur.role) || [];
        
        // If profile is complete, admins can see basic academic info but not sensitive personal data
        const isProfileComplete = profile.profile_complete;
        
        const filteredProfile = {
          ...profile,
          // Always visible fields for user management
          id: profile.id,
          user_id: profile.user_id,
          display_name: profile.display_name,
          avatar_url: profile.avatar_url,
          department: profile.department,
          year: profile.year,
          bio: profile.bio,
          github_username: profile.github_username,
          linkedin_username: profile.linkedin_username,
          skills: profile.skills,
          join_date: profile.join_date,
          created_at: profile.created_at,
          updated_at: profile.updated_at,
          profile_complete: profile.profile_complete,
          
          // Show academic info for completed profiles only
          full_name: isProfileComplete ? profile.full_name : null,
          student_id: isProfileComplete ? profile.student_id : null,
          year_level: isProfileComplete ? profile.year_level : null,
          campus: isProfileComplete ? profile.campus : null,
          gpa: isProfileComplete ? profile.gpa : null,
          graduation_year: isProfileComplete ? profile.graduation_year : null,
          
          // Keep sensitive personal data private
          phone_number: null,
          emergency_contact: null,
          current_address: null,
          permanent_address: null,
          city: null,
          region: null,
          previous_robotics_experience: isProfileComplete ? profile.previous_robotics_experience : null,
          programming_experience: isProfileComplete ? profile.programming_experience : null,
          hardware_experience: isProfileComplete ? profile.hardware_experience : null,
          competition_experience: isProfileComplete ? profile.competition_experience : null,
          career_goals: isProfileComplete ? profile.career_goals : null,
          why_join_arc: isProfileComplete ? profile.why_join_arc : null,
          available_hours_per_week: isProfileComplete ? profile.available_hours_per_week : null,
          preferred_meeting_times: isProfileComplete ? profile.preferred_meeting_times : null,
          can_attend_competitions: isProfileComplete ? profile.can_attend_competitions : null,
          can_work_weekends: isProfileComplete ? profile.can_work_weekends : null,
          special_accommodations: null, // Keep private
          additional_info: null, // Keep private
          
          roles,
          email: profile.display_name ? `${profile.display_name.toLowerCase().replace(' ', '.')}@arc.edu` : 'user@arc.edu'
        };

        return filteredProfile;
      });

      return combinedUsers;
    },
    enabled: !!user,
  });

  const { data: currentUserRole } = useQuery({
    queryKey: ['current-user-role', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);
        
      if (error) throw error;
      return data?.[0]?.role || null;
    },
    enabled: !!user?.id,
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: async ({ userId, newRole }: { userId: string; newRole: string }) => {
      // Remove existing roles for this user
      await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId);

      // Add new role  
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: newRole as any, // Cast to satisfy TypeScript
          assigned_by: user?.id
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Success",
        description: "User role updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update user role",
        variant: "destructive",
      });
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (profile: Partial<UserProfile>) => {
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: profile.display_name,
          department: profile.department,
          year: profile.year,
          bio: profile.bio,
          github_username: profile.github_username,
          linkedin_username: profile.linkedin_username,
          skills: profile.skills,
        })
        .eq('user_id', profile.user_id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const exportToExcel = () => {
    const completedUsers = users.filter(user => user.profile_complete);
    
    if (completedUsers.length === 0) {
      toast({
        title: "No Data",
        description: "No completed profiles to export",
        variant: "destructive",
      });
      return;
    }

    return completedUsers;
  };

  return {
    users,
    isLoading,
    error,
    currentUserRole,
    isAdmin: currentUserRole === 'admin',
    updateUserRole: (userId: string, newRole: string) => updateUserRoleMutation.mutate({ userId, newRole }),
    updateProfile: updateProfileMutation.mutate,
    isUpdatingRole: updateUserRoleMutation.isPending,
    isUpdatingProfile: updateProfileMutation.isPending,
    exportToExcel,
  };
}