
-- Impact counters table
CREATE TABLE public.impact_counters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  value integer NOT NULL DEFAULT 0,
  suffix text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.impact_counters ENABLE ROW LEVEL SECURITY;

-- Public read
CREATE POLICY "Anyone can view impact counters"
  ON public.impact_counters FOR SELECT
  USING (true);

-- Admin write
CREATE POLICY "Admins can insert impact counters"
  ON public.impact_counters FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update impact counters"
  ON public.impact_counters FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete impact counters"
  ON public.impact_counters FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Seed current hardcoded values
INSERT INTO public.impact_counters (label, value, suffix, sort_order) VALUES
  ('Estudantes Formados', 1500, '+', 1),
  ('Escolas Alcançadas', 30, '+', 2),
  ('Eventos Realizados', 50, '+', 3),
  ('Alcance Digital', 10000, '+', 4),
  ('Parcerias Institucionais', 15, '', 5);
