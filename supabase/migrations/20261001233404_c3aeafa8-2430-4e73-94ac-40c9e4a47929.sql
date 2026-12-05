DROP POLICY IF EXISTS "Anyone can view likes" ON public.blog_likes;
CREATE POLICY "Users can view own likes" ON public.blog_likes
FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Anyone can view blog media" ON public.blog_media;
CREATE POLICY "Editors can view blog media" ON public.blog_media
FOR SELECT TO authenticated USING (public.can_edit_blog(auth.uid()));

DROP POLICY IF EXISTS "Anyone can read blog media files" ON storage.objects;
CREATE POLICY "Editors can read blog media files" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'blog-media' AND public.can_edit_blog(auth.uid()));