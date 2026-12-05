
DROP POLICY IF EXISTS "Anyone can insert security events" ON public.security_events;
REVOKE INSERT ON public.security_events FROM anon, authenticated;
-- service_role já tem ALL via GRANT anterior; nenhuma nova policy necessária pois service_role faz bypass de RLS.
