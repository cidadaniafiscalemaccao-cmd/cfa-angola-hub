-- Restrict direct RPC access to has_role() from anon. It is still used inside
-- RLS policies (which run as the authenticated role) and remains executable
-- there. Anonymous users have no roles, so they have no legitimate reason to
-- call this function directly.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;
