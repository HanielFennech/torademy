/*
  # Fix lesson stats table and relationships
  
  1. Changes
    - Drop existing lesson_stats table and recreate with proper structure
    - Add single row per lesson with counters
    - Add proper foreign key and unique constraints
    
  2. Security
    - Maintain existing RLS policies
    - Ensure proper access control
*/

-- Drop existing table and function
DROP TABLE IF EXISTS lesson_stats CASCADE;
DROP FUNCTION IF EXISTS increment_counter CASCADE;

-- Create new lesson_stats table
CREATE TABLE public.lesson_stats (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
    listens integer NOT NULL DEFAULT 0,
    downloads integer NOT NULL DEFAULT 0,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(lesson_id)
);

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger
CREATE TRIGGER update_lesson_stats_updated_at
    BEFORE UPDATE ON public.lesson_stats
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE public.lesson_stats ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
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

-- Create function to increment counters
CREATE OR REPLACE FUNCTION increment_lesson_stat(lesson_uuid uuid, stat_name text)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO lesson_stats (lesson_id, listens, downloads)
    VALUES (lesson_uuid, 
            CASE WHEN stat_name = 'listens' THEN 1 ELSE 0 END,
            CASE WHEN stat_name = 'downloads' THEN 1 ELSE 0 END)
    ON CONFLICT (lesson_id) 
    DO UPDATE SET
        listens = CASE 
            WHEN stat_name = 'listens' 
            THEN lesson_stats.listens + 1 
            ELSE lesson_stats.listens 
        END,
        downloads = CASE 
            WHEN stat_name = 'downloads' 
            THEN lesson_stats.downloads + 1 
            ELSE lesson_stats.downloads 
        END;
END;
$$;