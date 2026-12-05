-- Guard: no session => false, so exposing EXECUTE to anon is safe.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT CASE WHEN _user_id IS NULL THEN false ELSE EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  ) END
$$;

CREATE OR REPLACE FUNCTION public.can_edit_blog(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT CASE WHEN _user_id IS NULL THEN false ELSE EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role::text IN ('admin','editor')
  ) END
$$;

GRANT EXECUTE ON FUNCTION public.can_edit_blog(uuid) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated, service_role;

-- Public listing must not include archived posts.
DROP POLICY IF EXISTS "Anyone can view published posts" ON public.blog_posts;
CREATE POLICY "Anyone can view published posts"
ON public.blog_posts FOR SELECT
USING (
  status = ANY (ARRAY['publicado'::blog_post_status, 'actualizado'::blog_post_status])
  OR public.can_edit_blog(auth.uid())
);
