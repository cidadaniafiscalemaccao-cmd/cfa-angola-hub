-- Program downloads are written exclusively by the service-role edge function
-- (track-program-download), which bypasses RLS. Lock out all direct client writes.

REVOKE INSERT, UPDATE, DELETE ON public.program_downloads FROM anon, authenticated;
REVOKE SELECT ON public.program_downloads FROM anon;
GRANT SELECT ON public.program_downloads TO authenticated;
GRANT ALL ON public.program_downloads TO service_role;

ALTER TABLE public.program_downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_downloads FORCE ROW LEVEL SECURITY;

-- Explicit deny policies so intent is unambiguous to auditors/scanners.
DROP POLICY IF EXISTS "No client inserts on program downloads" ON public.program_downloads;
CREATE POLICY "No client inserts on program downloads"
ON public.program_downloads
FOR INSERT
TO anon, authenticated
WITH CHECK (false);

DROP POLICY IF EXISTS "No client updates on program downloads" ON public.program_downloads;
CREATE POLICY "No client updates on program downloads"
ON public.program_downloads
FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "No client deletes on program downloads" ON public.program_downloads;
CREATE POLICY "No client deletes on program downloads"
ON public.program_downloads
FOR DELETE
TO anon, authenticated
USING (false);
