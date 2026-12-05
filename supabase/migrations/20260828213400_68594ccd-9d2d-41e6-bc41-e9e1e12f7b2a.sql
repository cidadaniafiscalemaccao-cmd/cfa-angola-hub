-- =========================================================
-- CFA Blog — Fase 1: fundações (esquema, papéis, permissões)
-- =========================================================

-- 1. Papel de editor (valor novo do enum; não usado literalmente nesta migração)
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'editor';

-- 2. Enums do blog
DO $$ BEGIN
  CREATE TYPE public.blog_post_status AS ENUM ('rascunho','em_revisao','aprovado','agendado','publicado','actualizado','arquivado');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.blog_comment_status AS ENUM ('pendente','aprovado','rejeitado','spam');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.blog_badge_type AS ENUM ('historico','reconhecimento');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.blog_media_kind AS ENUM ('image','pdf','document','file','video','audio');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 3. Helpers
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

-- Editorial access = admin OR editor (evita literal do novo valor de enum nesta transacção)
CREATE OR REPLACE FUNCTION public.can_edit_blog(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role::text IN ('admin','editor')
  )
$$;

REVOKE EXECUTE ON FUNCTION public.can_edit_blog(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_edit_blog(uuid) TO authenticated, service_role;

-- =========================================================
-- 4. Autores editoriais
-- =========================================================
CREATE TABLE public.blog_authors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  photo_url text,
  bio text,
  topic_area text,
  joined_at date,
  professional_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  visible boolean NOT NULL DEFAULT true,
  internal_notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_authors TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_authors TO authenticated;
GRANT ALL ON public.blog_authors TO service_role;
ALTER TABLE public.blog_authors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view visible authors" ON public.blog_authors FOR SELECT USING (visible = true OR public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can insert authors" ON public.blog_authors FOR INSERT TO authenticated WITH CHECK (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can update authors" ON public.blog_authors FOR UPDATE TO authenticated USING (public.can_edit_blog(auth.uid()));
CREATE POLICY "Admins can delete authors" ON public.blog_authors FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_blog_authors_updated BEFORE UPDATE ON public.blog_authors FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- 5. Categorias
-- =========================================================
CREATE TABLE public.blog_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  color text,
  icon text,
  sort_order integer NOT NULL DEFAULT 0,
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_categories TO authenticated;
GRANT ALL ON public.blog_categories TO service_role;
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view categories" ON public.blog_categories FOR SELECT USING (true);
CREATE POLICY "Editors can insert categories" ON public.blog_categories FOR INSERT TO authenticated WITH CHECK (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can update categories" ON public.blog_categories FOR UPDATE TO authenticated USING (public.can_edit_blog(auth.uid()));
CREATE POLICY "Admins can delete categories" ON public.blog_categories FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_blog_categories_updated BEFORE UPDATE ON public.blog_categories FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- 6. Tags
-- =========================================================
CREATE TABLE public.blog_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_tags TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_tags TO authenticated;
GRANT ALL ON public.blog_tags TO service_role;
ALTER TABLE public.blog_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view tags" ON public.blog_tags FOR SELECT USING (true);
CREATE POLICY "Editors can insert tags" ON public.blog_tags FOR INSERT TO authenticated WITH CHECK (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can update tags" ON public.blog_tags FOR UPDATE TO authenticated USING (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can delete tags" ON public.blog_tags FOR DELETE TO authenticated USING (public.can_edit_blog(auth.uid()));

-- =========================================================
-- 7. Media Library
-- =========================================================
CREATE TABLE public.blog_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name text NOT NULL,
  file_url text NOT NULL,
  kind public.blog_media_kind NOT NULL DEFAULT 'image',
  mime_type text,
  size_bytes bigint,
  width integer,
  height integer,
  alt_text text,
  description text,
  tags text[] NOT NULL DEFAULT '{}',
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_media TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_media TO authenticated;
GRANT ALL ON public.blog_media TO service_role;
ALTER TABLE public.blog_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view blog media" ON public.blog_media FOR SELECT USING (true);
CREATE POLICY "Editors can insert blog media" ON public.blog_media FOR INSERT TO authenticated WITH CHECK (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can update blog media" ON public.blog_media FOR UPDATE TO authenticated USING (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can delete blog media" ON public.blog_media FOR DELETE TO authenticated USING (public.can_edit_blog(auth.uid()));
CREATE TRIGGER trg_blog_media_updated BEFORE UPDATE ON public.blog_media FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- 8. Artigos
-- =========================================================
CREATE TABLE public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  excerpt text,
  slug text NOT NULL UNIQUE,
  content jsonb NOT NULL DEFAULT '{"blocks":[]}'::jsonb,
  cover_url text,
  cover_alt text,
  category_id uuid REFERENCES public.blog_categories(id) ON DELETE SET NULL,
  author_id uuid REFERENCES public.blog_authors(id) ON DELETE SET NULL,
  status public.blog_post_status NOT NULL DEFAULT 'rascunho',
  published_at timestamptz,
  scheduled_for timestamptz,
  content_updated_at timestamptz,
  reading_minutes integer NOT NULL DEFAULT 1,
  featured boolean NOT NULL DEFAULT false,
  language text NOT NULL DEFAULT 'pt',
  view_count integer NOT NULL DEFAULT 0,
  unique_view_count integer NOT NULL DEFAULT 0,
  like_count integer NOT NULL DEFAULT 0,
  comment_count integer NOT NULL DEFAULT 0,
  share_count integer NOT NULL DEFAULT 0,
  seo_title text,
  seo_description text,
  focus_keyword text,
  og_image_url text,
  canonical_url text,
  last_edited_by uuid,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_blog_posts_status_published ON public.blog_posts (status, published_at DESC);
CREATE INDEX idx_blog_posts_category ON public.blog_posts (category_id);
CREATE INDEX idx_blog_posts_author ON public.blog_posts (author_id);
GRANT SELECT ON public.blog_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_posts TO authenticated;
GRANT ALL ON public.blog_posts TO service_role;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published posts" ON public.blog_posts FOR SELECT
  USING (status IN ('publicado','actualizado','arquivado') OR public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can insert posts" ON public.blog_posts FOR INSERT TO authenticated WITH CHECK (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can update posts" ON public.blog_posts FOR UPDATE TO authenticated USING (public.can_edit_blog(auth.uid()));
CREATE POLICY "Admins can delete posts" ON public.blog_posts FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_blog_posts_updated BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Autoria original imutável: só admin pode alterar author_id
CREATE OR REPLACE FUNCTION public.blog_protect_authorship()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.author_id IS DISTINCT FROM OLD.author_id
     AND OLD.author_id IS NOT NULL
     AND NOT public.has_role(auth.uid(),'admin') THEN
    RAISE EXCEPTION 'A autoria original do artigo só pode ser alterada por um administrador';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_blog_posts_authorship BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.blog_protect_authorship();

-- Artigos <-> Tags
CREATE TABLE public.blog_post_tags (
  post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.blog_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);
GRANT SELECT ON public.blog_post_tags TO anon;
GRANT SELECT, INSERT, DELETE ON public.blog_post_tags TO authenticated;
GRANT ALL ON public.blog_post_tags TO service_role;
ALTER TABLE public.blog_post_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view post tags" ON public.blog_post_tags FOR SELECT USING (true);
CREATE POLICY "Editors can insert post tags" ON public.blog_post_tags FOR INSERT TO authenticated WITH CHECK (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can delete post tags" ON public.blog_post_tags FOR DELETE TO authenticated USING (public.can_edit_blog(auth.uid()));

-- Revisões
CREATE TABLE public.blog_post_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  snapshot jsonb NOT NULL,
  note text,
  edited_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_blog_revisions_post ON public.blog_post_revisions (post_id, created_at DESC);
GRANT SELECT, INSERT ON public.blog_post_revisions TO authenticated;
GRANT ALL ON public.blog_post_revisions TO service_role;
ALTER TABLE public.blog_post_revisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Editors can view revisions" ON public.blog_post_revisions FOR SELECT TO authenticated USING (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can insert revisions" ON public.blog_post_revisions FOR INSERT TO authenticated WITH CHECK (public.can_edit_blog(auth.uid()));

-- Redirects
CREATE TABLE public.blog_redirects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_path text NOT NULL UNIQUE,
  to_path text NOT NULL,
  status_code integer NOT NULL DEFAULT 301,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_redirects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_redirects TO authenticated;
GRANT ALL ON public.blog_redirects TO service_role;
ALTER TABLE public.blog_redirects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view redirects" ON public.blog_redirects FOR SELECT USING (true);
CREATE POLICY "Editors can insert redirects" ON public.blog_redirects FOR INSERT TO authenticated WITH CHECK (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can update redirects" ON public.blog_redirects FOR UPDATE TO authenticated USING (public.can_edit_blog(auth.uid()));
CREATE POLICY "Editors can delete redirects" ON public.blog_redirects FOR DELETE TO authenticated USING (public.can_edit_blog(auth.uid()));

-- =========================================================
-- 9. Interacção: comentários, likes, guardados, visualizações
-- =========================================================
CREATE TABLE public.blog_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  parent_id uuid REFERENCES public.blog_comments(id) ON DELETE CASCADE,
  author_name text,
  body text NOT NULL,
  status public.blog_comment_status NOT NULL DEFAULT 'pendente',
  moderated_by uuid,
  moderated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_blog_comments_post ON public.blog_comments (post_id, status, created_at DESC);
GRANT SELECT ON public.blog_comments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_comments TO authenticated;
GRANT ALL ON public.blog_comments TO service_role;
ALTER TABLE public.blog_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view approved comments" ON public.blog_comments FOR SELECT
  USING (status = 'aprovado' OR user_id = auth.uid() OR public.can_edit_blog(auth.uid()));
CREATE POLICY "Users can create own comments" ON public.blog_comments FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'pendente');
CREATE POLICY "Users can update own pending comments" ON public.blog_comments FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'pendente');
CREATE POLICY "Editors can moderate comments" ON public.blog_comments FOR UPDATE TO authenticated
  USING (public.can_edit_blog(auth.uid()));
CREATE POLICY "Users can delete own comments" ON public.blog_comments FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.can_edit_blog(auth.uid()));
CREATE TRIGGER trg_blog_comments_updated BEFORE UPDATE ON public.blog_comments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.blog_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, user_id)
);
GRANT SELECT ON public.blog_likes TO anon;
GRANT SELECT, INSERT, DELETE ON public.blog_likes TO authenticated;
GRANT ALL ON public.blog_likes TO service_role;
ALTER TABLE public.blog_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view likes" ON public.blog_likes FOR SELECT USING (true);
CREATE POLICY "Users can like once" ON public.blog_likes FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can remove own like" ON public.blog_likes FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.blog_saved_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, user_id)
);
GRANT SELECT, INSERT, DELETE ON public.blog_saved_posts TO authenticated;
GRANT ALL ON public.blog_saved_posts TO service_role;
ALTER TABLE public.blog_saved_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own saved posts" ON public.blog_saved_posts FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can save posts" ON public.blog_saved_posts FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can unsave posts" ON public.blog_saved_posts FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.blog_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  session_hash text NOT NULL,
  referrer text,
  locale text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_blog_views_post ON public.blog_views (post_id, created_at DESC);
CREATE INDEX idx_blog_views_session ON public.blog_views (post_id, session_hash, created_at DESC);
GRANT SELECT ON public.blog_views TO authenticated;
GRANT ALL ON public.blog_views TO service_role;
ALTER TABLE public.blog_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Editors can view analytics rows" ON public.blog_views FOR SELECT TO authenticated USING (public.can_edit_blog(auth.uid()));
CREATE POLICY "No client inserts on blog views" ON public.blog_views FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "No client updates on blog views" ON public.blog_views FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "No client deletes on blog views" ON public.blog_views FOR DELETE TO anon, authenticated USING (false);

-- Contadores desnormalizados
CREATE OR REPLACE FUNCTION public.blog_sync_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE target uuid;
BEGIN
  target := COALESCE(NEW.post_id, OLD.post_id);
  IF TG_TABLE_NAME = 'blog_likes' THEN
    UPDATE public.blog_posts SET like_count = (SELECT count(*) FROM public.blog_likes WHERE post_id = target) WHERE id = target;
  ELSIF TG_TABLE_NAME = 'blog_comments' THEN
    UPDATE public.blog_posts SET comment_count = (SELECT count(*) FROM public.blog_comments WHERE post_id = target AND status = 'aprovado') WHERE id = target;
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER trg_blog_likes_counter AFTER INSERT OR DELETE ON public.blog_likes FOR EACH ROW EXECUTE FUNCTION public.blog_sync_counters();
CREATE TRIGGER trg_blog_comments_counter AFTER INSERT OR UPDATE OR DELETE ON public.blog_comments FOR EACH ROW EXECUTE FUNCTION public.blog_sync_counters();

-- =========================================================
-- 10. Distintivos e Honras Históricas
-- =========================================================
CREATE TABLE public.blog_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  icon text,
  badge_type public.blog_badge_type NOT NULL DEFAULT 'reconhecimento',
  criteria text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_badges TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_badges TO authenticated;
GRANT ALL ON public.blog_badges TO service_role;
ALTER TABLE public.blog_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view badges" ON public.blog_badges FOR SELECT USING (true);
CREATE POLICY "Admins can insert badges" ON public.blog_badges FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can update badges" ON public.blog_badges FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can delete badges" ON public.blog_badges FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.blog_author_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES public.blog_authors(id) ON DELETE CASCADE,
  badge_id uuid NOT NULL REFERENCES public.blog_badges(id) ON DELETE CASCADE,
  awarded_at timestamptz NOT NULL DEFAULT now(),
  reason text,
  awarded_by uuid,
  UNIQUE (author_id, badge_id)
);
GRANT SELECT ON public.blog_author_badges TO anon;
GRANT SELECT, INSERT, DELETE ON public.blog_author_badges TO authenticated;
GRANT ALL ON public.blog_author_badges TO service_role;
ALTER TABLE public.blog_author_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view author badges" ON public.blog_author_badges FOR SELECT USING (true);
CREATE POLICY "Admins can award badges" ON public.blog_author_badges FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can revoke badges" ON public.blog_author_badges FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.blog_honours (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author_id uuid REFERENCES public.blog_authors(id) ON DELETE SET NULL,
  person_name text,
  period text,
  narrative text,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  awarded_at timestamptz NOT NULL DEFAULT now(),
  reason text,
  awarded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_honours TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_honours TO authenticated;
GRANT ALL ON public.blog_honours TO service_role;
ALTER TABLE public.blog_honours ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view honours" ON public.blog_honours FOR SELECT USING (true);
CREATE POLICY "Admins can insert honours" ON public.blog_honours FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can update honours" ON public.blog_honours FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can delete honours" ON public.blog_honours FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_blog_honours_updated BEFORE UPDATE ON public.blog_honours FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- 11. Seeds
-- =========================================================
INSERT INTO public.blog_categories (name, slug, description, sort_order) VALUES
  ('Educação Fiscal','educacao-fiscal','Conteúdos para compreender impostos e deveres fiscais em Angola.',1),
  ('Cidadania Fiscal','cidadania-fiscal','O papel do cidadão na construção de um Estado sustentável.',2),
  ('Fiscalidade','fiscalidade','Regras, obrigações e práticas fiscais aplicadas.',3),
  ('Contabilidade','contabilidade','Fundamentos e boas práticas contabilísticas.',4),
  ('Educação Financeira','educacao-financeira','Gestão de dinheiro, poupança e planeamento.',5),
  ('Empreendedorismo','empreendedorismo','Criar e formalizar negócios em Angola.',6),
  ('Legislação e Actualizações','legislacao-e-actualizacoes','Novidades legislativas e actualizações fiscais.',7),
  ('CFA','cfa','Actividades, projectos e vida institucional da CFA.',8);

INSERT INTO public.blog_tags (name, slug) VALUES
  ('IVA','iva'),('NIF','nif'),('AGT','agt'),('Impostos','impostos'),
  ('Facturação','facturacao'),('Angola','angola'),('Empresas','empresas'),
  ('Juventude','juventude'),('Contabilidade','contabilidade'),('IRT','irt');

INSERT INTO public.blog_badges (name, slug, description, badge_type, sort_order) VALUES
  ('Autor Fundador','autor-fundador','Integrou o grupo inicial de autores do CFA Blog.','historico',1),
  ('Primeira Publicação','primeira-publicacao','Marca a primeira publicação do autor no CFA Blog.','historico',2),
  ('Pioneiro Editorial','pioneiro-editorial','Contribuiu para a criação da linha editorial da CFA.','historico',3),
  ('Autor CFA','autor-cfa','Autor reconhecido oficialmente pela CFA.','reconhecimento',4),
  ('Autor Destaque','autor-destaque','Autoria de destaque pela relevância dos conteúdos.','reconhecimento',5),
  ('Especialista CFA','especialista-cfa','Reconhecimento por profundidade técnica na sua área.','reconhecimento',6),
  ('Contribuidor de Destaque','contribuidor-de-destaque','Contribuição notável para o projecto editorial.','reconhecimento',7),
  ('Autor Consistente','autor-consistente','Consistência e qualidade sustentada ao longo do tempo.','reconhecimento',8);