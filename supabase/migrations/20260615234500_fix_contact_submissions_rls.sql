-- Remove the broken "Service role can manage contact submissions" policy that
-- evaluates USING/WITH CHECK to false. Service role bypasses RLS by design,
-- so this policy serves no purpose and conflicts with admin access intent.
DROP POLICY IF EXISTS "Service role can manage contact submissions" ON public.contact_submissions;

-- Ensure admin SELECT/UPDATE policies exist (recreate to be safe)
DROP POLICY IF EXISTS "Admins can view contact submissions" ON public.contact_submissions;
CREATE POLICY "Admins can view contact submissions"
ON public.contact_submissions
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Admins can update contact submissions" ON public.contact_submissions;
CREATE POLICY "Admins can update contact submissions"
ON public.contact_submissions
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Admins can delete contact submissions" ON public.contact_submissions;
CREATE POLICY "Admins can delete contact submissions"
ON public.contact_submissions
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Inserts are performed by the edge function using the service role, which
-- bypasses RLS. No anon/authenticated INSERT policy is created intentionally.
