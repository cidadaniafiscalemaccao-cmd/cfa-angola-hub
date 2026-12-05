CREATE TABLE public.site_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  badge text,
  link_url text NOT NULL DEFAULT '/',
  cta_label text NOT NULL DEFAULT 'Saber mais',
  countdown_to timestamptz,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean NOT NULL DEFAULT true,
  show_fireworks boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_announcements TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_announcements TO authenticated;
GRANT ALL ON public.site_announcements TO service_role;
ALTER TABLE public.site_announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public sees active announcements" ON public.site_announcements FOR SELECT TO anon
  USING (active = true AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at > now()));
CREATE POLICY "Signed-in see active or admin all" ON public.site_announcements FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR (active = true AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at > now())));
CREATE POLICY "Admins insert announcements" ON public.site_announcements FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update announcements" ON public.site_announcements FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete announcements" ON public.site_announcements FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER site_announcements_updated BEFORE UPDATE ON public.site_announcements FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.site_announcements (title, description, badge, link_url, cta_label, countdown_to)
SELECT 'Tax Quest — a plataforma de educação fiscal da CFA', 'Lançamento previsto: 16 de Setembro · missões, quizzes e desafios', 'Brevemente', '/tax-quest', 'Ver contagem', '2026-09-16T00:00:00+01:00';