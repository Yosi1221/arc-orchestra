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

      // Get user emails from auth metadata
      // For now, we'll use a simplified approach since auth.admin requires service role
      // In a real app, you'd need proper admin access or store emails in profiles
      const combinedUsers: UserProfile[] = profiles.map(profile => {
        const roles = userRoles?.filter(ur => ur.user_id === profile.user_id).map(ur => ur.role) || [];
        
        return {
          ...profile,
          roles,
          email: profile.display_name ? `${profile.display_name.toLowerCase().replace(' ', '.')}@arc.edu` : 'user@arc.edu'
        };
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
  };
}