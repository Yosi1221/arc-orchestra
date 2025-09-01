-- Remove broad admin access policy
DROP POLICY IF EXISTS "Users can view own profile, admins can view all" ON public.profiles;

-- Create policy that allows users to view their own complete profile
CREATE POLICY "Users can view own complete profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id);

-- Create a secure admin view with only non-sensitive fields for user management
CREATE OR REPLACE VIEW public.admin_profiles_view AS
SELECT 
  id,
  user_id,
  display_name,
  avatar_url,
  department,
  year,
  bio,
  github_username,
  linkedin_username,
  skills,
  join_date,
  created_at,
  updated_at,
  profile_complete,
  -- Exclude sensitive fields: phone_number, emergency_contact, 
  -- student_id, addresses, gpa, personal details
  NULL::text as full_name,
  NULL::text as phone_number,
  NULL::text as emergency_contact,
  NULL::text as student_id,
  NULL::text as current_address,
  NULL::text as permanent_address,
  NULL::text as city,
  NULL::text as region,
  NULL::numeric as gpa
FROM public.profiles
WHERE is_admin(auth.uid());

-- Grant access to the admin view
GRANT SELECT ON public.admin_profiles_view TO authenticated;

-- Create RLS policy for admin view
ALTER VIEW public.admin_profiles_view SET (security_invoker = on);

-- Create policy for admins to access the restricted view
CREATE POLICY "Admins can view non-sensitive profile data" 
ON public.profiles 
FOR SELECT 
USING (
  is_admin(auth.uid()) AND 
  -- Only allow access to non-sensitive fields through specific queries
  false -- This will be handled through the view instead
);