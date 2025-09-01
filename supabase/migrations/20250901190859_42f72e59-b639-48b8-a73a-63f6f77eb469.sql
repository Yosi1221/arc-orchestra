-- Fix security vulnerability: Restrict profile viewing to own profile + admins
DROP POLICY IF EXISTS "Profiles are viewable by authenticated users" ON public.profiles;

-- Create new policy that allows users to view only their own profile, and admins to view all
CREATE POLICY "Users can view own profile, admins can view all" 
ON public.profiles 
FOR SELECT 
USING (
  auth.uid() = user_id OR is_admin(auth.uid())
);