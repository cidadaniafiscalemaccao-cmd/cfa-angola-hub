-- Public content: scope reads to meaningful conditions; admins/editors see everything
DROP POLICY IF EXISTS "Anyone can view impact counters" ON public.impact_counters;
CREATE POLICY "Public can view visible impact counters" ON public.impact_counters FOR SELECT TO anon, authenticated
  USING (visible = true OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "Anyone can view transparency documents" ON public.transparency_documents;
CREATE POLICY "Public can view transparency documents" ON public.transparency_documents FOR SELECT TO anon, authenticated
  USING (title IS NOT NULL AND (status IS DISTINCT FROM 'rascunho' OR public.has_role(auth.uid(),'admin')));

DROP POLICY IF EXISTS "Anyone can view gallery items" ON public.gallery_items;
CREATE POLICY "Public can view gallery items" ON public.gallery_items FOR SELECT TO anon, authenticated
  USING (media_url IS NOT NULL AND media_url <> '');

DROP POLICY IF EXISTS "Anyone can view post tags" ON public.blog_post_tags;
CREATE POLICY "Public can view tags of published posts" ON public.blog_post_tags FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.blog_posts p WHERE p.id = post_id AND (p.status IN ('publicado','actualizado') OR public.can_edit_blog(auth.uid()))));

DROP POLICY IF EXISTS "Anyone can view author badges" ON public.blog_author_badges;
CREATE POLICY "Public can view badges of visible authors" ON public.blog_author_badges FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.blog_authors a WHERE a.id = author_id AND (a.visible OR public.can_edit_blog(auth.uid()))));

DROP POLICY IF EXISTS "Anyone can view honours" ON public.blog_honours;
CREATE POLICY "Public can view honours" ON public.blog_honours FOR SELECT TO anon, authenticated
  USING (author_id IS NULL OR EXISTS (SELECT 1 FROM public.blog_authors a WHERE a.id = author_id AND (a.visible OR public.can_edit_blog(auth.uid()))));

DROP POLICY IF EXISTS "Anyone can view badges" ON public.blog_badges;
CREATE POLICY "Public can view badges" ON public.blog_badges FOR SELECT TO anon, authenticated USING (slug <> '');

DROP POLICY IF EXISTS "Anyone can view categories" ON public.blog_categories;
CREATE POLICY "Public can view categories" ON public.blog_categories FOR SELECT TO anon, authenticated USING (slug <> '');

DROP POLICY IF EXISTS "Anyone can view tags" ON public.blog_tags;
CREATE POLICY "Public can view tags" ON public.blog_tags FOR SELECT TO anon, authenticated USING (slug <> '');

DROP POLICY IF EXISTS "Anyone can view redirects" ON public.blog_redirects;
CREATE POLICY "Public can view redirects" ON public.blog_redirects FOR SELECT TO anon, authenticated
  USING (status_code IN (301,302,307,308));

-- service_role bypasses RLS; the explicit allow-all rule is unnecessary
DROP POLICY IF EXISTS "Service role only on rate_limits" ON public.rate_limits;

-- Public buckets serve files via public URLs without a read rule; restrict listing to admins
DROP POLICY IF EXISTS "Anyone can view gallery files" ON storage.objects;
CREATE POLICY "Admins can list gallery files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'gallery' AND public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Public can view transparency files" ON storage.objects;
CREATE POLICY "Admins can list transparency files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'transparency' AND public.has_role(auth.uid(),'admin'));