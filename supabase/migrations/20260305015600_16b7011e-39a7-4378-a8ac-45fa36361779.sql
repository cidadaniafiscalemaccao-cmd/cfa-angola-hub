CREATE POLICY "Admins can view contact submissions"
ON public.contact_submissions
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update contact submissions"
ON public.contact_submissions
FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));