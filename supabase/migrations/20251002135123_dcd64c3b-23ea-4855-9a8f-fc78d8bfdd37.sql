-- Create a view for public profile information that excludes sensitive data
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
  p.id,
  p.user_id,
  p.display_name,
  p.avatar_url,
  p.bio,
  p.skills,
  p.github_username,
  p.linkedin_username,
  p.department,
  p.year,
  p.join_date,
  p.profile_complete,
  p.project_interests,
  p.created_at
FROM public.profiles p;

-- Enable RLS on the view
ALTER VIEW public.public_profiles SET (security_invoker = true);

-- Add a new policy to allow authenticated users to view other users' PUBLIC profile info
CREATE POLICY "Authenticated users can view public profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  -- Allow viewing public fields of other users
  -- This will work with the public_profiles view
  true
);

-- Note: The existing "Users can view own complete profile" and "Admins can view profiles for management" 
-- policies remain in place, allowing full access to sensitive data for the user themselves and admins.
-- The new policy allows viewing rows, but the application layer should use public_profiles view 
-- to restrict which columns are returned for other users' profiles.