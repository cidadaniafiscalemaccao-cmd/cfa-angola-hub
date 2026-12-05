CREATE POLICY "Anyone can read blog media files"
ON storage.objects FOR SELECT
USING (bucket_id = 'blog-media');

CREATE POLICY "Editors can upload blog media files"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'blog-media' AND public.can_edit_blog(auth.uid()));

CREATE POLICY "Editors can update blog media files"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'blog-media' AND public.can_edit_blog(auth.uid()));

CREATE POLICY "Editors can delete blog media files"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'blog-media' AND public.can_edit_blog(auth.uid()));