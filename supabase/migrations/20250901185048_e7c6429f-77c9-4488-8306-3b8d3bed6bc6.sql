-- Add RLS policy for arc table (appears to be a test/placeholder table)
CREATE POLICY "Allow authenticated users to read arc data"
ON public.arc
FOR SELECT
TO authenticated
USING (true);

-- Also add insert policy if needed
CREATE POLICY "Allow authenticated users to insert arc data"
ON public.arc  
FOR INSERT
TO authenticated
WITH CHECK (true);