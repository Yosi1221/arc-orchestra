-- Fix critical security vulnerability by removing the insecure admin_profiles_view
-- The application doesn't use this view, and it bypasses RLS policies

-- Drop the vulnerable view that exposes sensitive student data
DROP VIEW IF EXISTS public.admin_profiles_view;

-- Fix user_roles table to restrict who can see role information
-- Drop the existing overly permissive policy that allows anyone to view all roles
DROP POLICY IF EXISTS "User roles are viewable by authenticated users" ON user_roles;

-- Create a more secure policy: Users can only see their own role, admins can see all
CREATE POLICY "Users can view own role, admins view all"
ON user_roles
FOR SELECT
USING (
  auth.uid() = user_id OR public.is_admin(auth.uid())
);