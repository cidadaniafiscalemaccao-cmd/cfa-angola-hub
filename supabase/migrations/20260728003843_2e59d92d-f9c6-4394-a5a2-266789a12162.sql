CREATE TABLE public.program_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id text NOT NULL DEFAULT 'workshop-2026',
  ip_hash text,
  user_agent_family text,
  referrer text,
  locale text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.program_downloads TO authenticated;
GRANT ALL ON public.program_downloads TO service_role;

ALTER TABLE public.program_downloads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view program downloads"
  ON public.program_downloads
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX idx_program_downloads_created_at ON public.program_downloads (created_at DESC);
CREATE INDEX idx_program_downloads_program_id ON public.program_downloads (program_id);