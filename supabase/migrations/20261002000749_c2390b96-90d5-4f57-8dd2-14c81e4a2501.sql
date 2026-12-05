DROP POLICY IF EXISTS "Public can view visible impact counters" ON public.impact_counters;
CREATE POLICY "Visitors view visible impact counters" ON public.impact_counters FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Users view impact counters" ON public.impact_counters FOR SELECT TO authenticated USING (visible = true OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "Public can view transparency documents" ON public.transparency_documents;
CREATE POLICY "Visitors view transparency documents" ON public.transparency_documents FOR SELECT TO anon USING (title IS NOT NULL AND status IS DISTINCT FROM 'rascunho');
CREATE POLICY "Users view transparency documents" ON public.transparency_documents FOR SELECT TO authenticated USING (title IS NOT NULL AND (status IS DISTINCT FROM 'rascunho' OR public.has_role(auth.uid(),'admin')));

DROP POLICY IF EXISTS "Public can view tags of published posts" ON public.blog_post_tags;
CREATE POLICY "Visitors view tags of published posts" ON public.blog_post_tags FOR SELECT TO anon USING (EXISTS (SELECT 1 FROM public.blog_posts p WHERE p.id = post_id AND p.status IN ('publicado','actualizado')));
CREATE POLICY "Users view post tags" ON public.blog_post_tags FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.blog_posts p WHERE p.id = post_id AND (p.status IN ('publicado','actualizado') OR public.can_edit_blog(auth.uid()))));

DROP POLICY IF EXISTS "Public can view badges of visible authors" ON public.blog_author_badges;
CREATE POLICY "Visitors view badges of visible authors" ON public.blog_author_badges FOR SELECT TO anon USING (EXISTS (SELECT 1 FROM public.blog_authors a WHERE a.id = author_id AND a.visible));
CREATE POLICY "Users view author badges" ON public.blog_author_badges FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.blog_authors a WHERE a.id = author_id AND (a.visible OR public.can_edit_blog(auth.uid()))));

DROP POLICY IF EXISTS "Public can view honours" ON public.blog_honours;
CREATE POLICY "Visitors view honours" ON public.blog_honours FOR SELECT TO anon USING (author_id IS NULL OR EXISTS (SELECT 1 FROM public.blog_authors a WHERE a.id = author_id AND a.visible));
CREATE POLICY "Users view honours" ON public.blog_honours FOR SELECT TO authenticated USING (author_id IS NULL OR EXISTS (SELECT 1 FROM public.blog_authors a WHERE a.id = author_id AND (a.visible OR public.can_edit_blog(auth.uid()))));