-- Create transparency_documents table for public document repository
CREATE TABLE public.transparency_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  title_en text,
  title_fr text,
  category text NOT NULL CHECK (category IN ('activity_report', 'financial_report', 'statutes', 'minutes', 'policy')),
  year integer,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('available', 'pending', 'planned')),
  file_url text,
  description text,
  description_en text,
  description_fr text,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE public.transparency_documents ENABLE ROW LEVEL SECURITY;

-- Public read access (anyone can view documents)
CREATE POLICY "Anyone can view transparency documents"
ON public.transparency_documents FOR SELECT
USING (true);

-- Admin insert access
CREATE POLICY "Admins can insert transparency documents"
ON public.transparency_documents FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Admin update access
CREATE POLICY "Admins can update transparency documents"
ON public.transparency_documents FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admin delete access
CREATE POLICY "Admins can delete transparency documents"
ON public.transparency_documents FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Create storage bucket for transparency documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('transparency', 'transparency', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for transparency bucket
CREATE POLICY "Public can view transparency files"
ON storage.objects FOR SELECT
USING (bucket_id = 'transparency');

CREATE POLICY "Admins can upload transparency files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'transparency' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update transparency files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'transparency' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete transparency files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'transparency' AND public.has_role(auth.uid(), 'admin'));