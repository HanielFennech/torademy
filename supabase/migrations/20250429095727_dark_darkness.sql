/*
  # Add lesson stats table
  
  1. New Tables
    - `lesson_stats`
      - `id` (uuid, primary key)
      - `lesson_id` (uuid, references lessons.id)
      - `listens` (integer, default 0)
      - `downloads` (integer, default 0)
      - `created_at` (timestamp with timezone)
      - `updated_at` (timestamp with timezone)
  
  2. Security
    - Enable RLS on `lesson_stats` table
    - Add policies for:
      - Public read access
      - Authenticated users can create and update stats
  
  3. Foreign Keys
    - `lesson_id` references `lessons.id` with cascade delete
*/

-- Create the lesson_stats table
CREATE TABLE IF NOT EXISTS public.lesson_stats (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
    listens integer NOT NULL DEFAULT 0,
    downloads integer NOT NULL DEFAULT 0,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.lesson_stats ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Public read access"
    ON public.lesson_stats
    FOR SELECT
    TO public
    USING (true);

CREATE POLICY "Authenticated users can create stats"
    ON public.lesson_stats
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Authenticated users can update stats"
    ON public.lesson_stats
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Create an index on lesson_id for better query performance
CREATE INDEX IF NOT EXISTS lesson_stats_lesson_id_idx ON public.lesson_stats(lesson_id);

-- Add a trigger to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_lesson_stats_updated_at
    BEFORE UPDATE ON public.lesson_stats
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();