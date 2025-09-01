-- Remove the broken admin policy
DROP POLICY IF EXISTS "Admins can view non-sensitive profile data" ON public.profiles;

-- Create a policy that allows admins to view profiles for user management
-- but we'll handle sensitive data filtering in the application layer
CREATE POLICY "Admins can view profiles for management" 
ON public.profiles 
FOR SELECT 
USING (is_admin(auth.uid()));

-- Add audit logging function for admin profile access
CREATE OR REPLACE FUNCTION log_admin_profile_access()
RETURNS TRIGGER AS $$
BEGIN
  -- This could be extended to log to an audit table if needed
  RAISE NOTICE 'Admin % accessed profile %', auth.uid(), NEW.user_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;