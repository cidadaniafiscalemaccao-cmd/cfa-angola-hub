-- blog_posts
DROP POLICY IF EXISTS "Anyone can view published posts" ON public.blog_posts;
CREATE POLICY "Public can view published posts"
ON public.blog_posts FOR SELECT TO anon
USING (status = ANY (ARRAY['publicado'::blog_post_status, 'actualizado'::blog_post_status]));
CREATE POLICY "Signed-in can view published posts"
ON public.blog_posts FOR SELECT TO authenticated
USING (
  status = ANY (ARRAY['publicado'::blog_post_status, 'actualizado'::blog_post_status])
  OR public.can_edit_blog(auth.uid())
);

-- blog_authors
DROP POLICY IF EXISTS "Anyone can view visible authors" ON public.blog_authors;
CREATE POLICY "Public can view visible authors"
ON public.blog_authors FOR SELECT TO anon
USING (visible = true);
CREATE POLICY "Signed-in can view authors"
ON public.blog_authors FOR SELECT TO authenticated
USING (visible = true OR public.can_edit_blog(auth.uid()));

-- blog_comments
DROP POLICY IF EXISTS "Anyone can view approved comments" ON public.blog_comments;
CREATE POLICY "Public can view approved comments"
ON public.blog_comments FOR SELECT TO anon
USING (status = 'aprovado'::blog_comment_status);
CREATE POLICY "Signed-in can view comments"
ON public.blog_comments FOR SELECT TO authenticated
USING (status = 'aprovado'::blog_comment_status OR user_id = auth.uid() OR public.can_edit_blog(auth.uid()));

REVOKE EXECUTE ON FUNCTION public.can_edit_blog(uuid) FROM anon, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_edit_blog(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
