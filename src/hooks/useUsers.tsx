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

  // First check if current user is admin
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

  const isAdmin = currentUserRole === 'admin';

  const { data: users = [], isLoading, error } = useQuery({
    queryKey: ['users', isAdmin],
    queryFn: async () => {
      // Admins can see full profiles, regular users see public profiles only
      if (isAdmin) {
        // Admin: Get complete profiles with sensitive data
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

        const combinedUsers: UserProfile[] = profiles.map(profile => {
          const roles = userRoles?.filter(ur => ur.user_id === profile.user_id).map(ur => ur.role) || [];
          
          return {
            ...profile,
            roles,
            email: profile.display_name ? `${profile.display_name.toLowerCase().replace(' ', '.')}@arc.edu` : 'user@arc.edu'
          };
        });

        return combinedUsers;
      } else {
        // Regular user: Get public profiles only (safe fields)
        const { data: profiles, error: profilesError } = await supabase
          .from('public_profiles')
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

        const combinedUsers: UserProfile[] = profiles.map(profile => {
          const roles = userRoles?.filter(ur => ur.user_id === profile.user_id).map(ur => ur.role) || [];
          
          return {
            ...profile,
            updated_at: profile.created_at, // Use created_at as fallback for updated_at
            year: null, // Not in public_profiles view
            // Set sensitive fields to null for non-admin users
            full_name: null,
            student_id: null,
            phone_number: null,
            emergency_contact: null,
            year_level: null,
            campus: null,
            gpa: null,
            graduation_year: null,
            current_address: null,
            permanent_address: null,
            city: null,
            region: null,
            previous_robotics_experience: null,
            programming_experience: null,
            hardware_experience: null,
            competition_experience: null,
            career_goals: null,
            why_join_arc: null,
            available_hours_per_week: null,
            preferred_meeting_times: null,
            can_attend_competitions: null,
            can_work_weekends: null,
            special_accommodations: null,
            additional_info: null,
            roles,
            email: profile.display_name ? `${profile.display_name.toLowerCase().replace(' ', '.')}@arc.edu` : 'user@arc.edu'
          };
        });

        return combinedUsers;
      }
    },
    enabled: !!user && currentUserRole !== undefined,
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

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      // Delete user roles first
      await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId);

      // Delete user profile
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Success",
        description: "User deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete user",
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
    isAdmin,
    updateUserRole: (userId: string, newRole: string) => updateUserRoleMutation.mutate({ userId, newRole }),
    updateProfile: updateProfileMutation.mutate,
    deleteUser: (userId: string) => deleteUserMutation.mutate(userId),
    isUpdatingRole: updateUserRoleMutation.isPending,
    isUpdatingProfile: updateProfileMutation.isPending,
    isDeletingUser: deleteUserMutation.isPending,
    exportToExcel,
  };
}