-- Fix security issue: Remove public access to sensitive profile data
-- The profiles table contains highly sensitive personal information that should only be 
-- accessible to the profile owner and admins. Non-sensitive data is available through 
-- the public_profiles view.

-- Drop the overly permissive policy that exposes all profile data
DROP POLICY IF EXISTS "Authenticated users can view public profiles" ON public.profiles;

-- Fix session_participants exposure: Restrict to user's own records, session creators, and admins
DROP POLICY IF EXISTS "Anyone can view session participants" ON public.session_participants;

-- Drop existing policy if it exists (from previous migration attempt)
DROP POLICY IF EXISTS "Users can view relevant session participants" ON public.session_participants;

-- Create new restricted policy for session participants
-- Users can view: their own participation records, or if they're the session creator, or if they're admin
CREATE POLICY "Users can view relevant session participants"
ON public.session_participants
FOR SELECT
USING (
  auth.uid() = user_id 
  OR auth.uid() IN (
    SELECT created_by FROM public.sessions WHERE id = session_id
  )
  OR public.is_admin(auth.uid())
);