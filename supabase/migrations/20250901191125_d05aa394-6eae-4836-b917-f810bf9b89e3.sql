-- Fix function security by setting search_path
CREATE OR REPLACE FUNCTION log_admin_profile_access()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- This could be extended to log to an audit table if needed
  RAISE NOTICE 'Admin % accessed profile %', auth.uid(), NEW.user_id;
  RETURN NEW;
END;
$$;