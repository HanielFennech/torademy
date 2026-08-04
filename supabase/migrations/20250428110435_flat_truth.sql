/*
  # Add authors table
  
  1. New Tables
    - `authors`
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `description` (text)
      - `photo_url` (text)
      - `created_at` (timestamp)
  
  2. Security
    - Enable RLS on `authors` table
    - Add policies for:
      - Public read access
      - Authenticated users can create/update/delete authors
*/

-- Create authors table
CREATE TABLE IF NOT EXISTS public.authors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  photo_url text,
  created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Public read access"
  ON public.authors FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can create authors"
  ON public.authors FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update authors"
  ON public.authors FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete authors"
  ON public.authors FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);