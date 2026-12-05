-- Add is_read column to contact_submissions
ALTER TABLE public.contact_submissions ADD COLUMN is_read boolean NOT NULL DEFAULT false;