/*
  # Add lesson stats table and policies
  
  1. Changes
    - Create lesson_stats table if it doesn't exist
    - Add RLS policies if they don't exist
    - Add index and trigger for updated_at
    
  2. Security
    - Enable RLS
    - Public read access
    - Authenticated users can create/update stats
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

-- Create policies if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'lesson_stats' AND policyname = 'Public read access'
    ) THEN
        CREATE POLICY "Public read access"
            ON public.lesson_stats
            FOR SELECT
            TO public
            USING (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'lesson_stats' AND policyname = 'Authenticated users can create stats'
    ) THEN
        CREATE POLICY "Authenticated users can create stats"
            ON public.lesson_stats
            FOR INSERT
            TO authenticated
            WITH CHECK (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'lesson_stats' AND policyname = 'Authenticated users can update stats'
    ) THEN
        CREATE POLICY "Authenticated users can update stats"
            ON public.lesson_stats
            FOR UPDATE
            TO authenticated
            USING (true)
            WITH CHECK (true);
    END IF;
END $$;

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

DROP TRIGGER IF EXISTS update_lesson_stats_updated_at ON public.lesson_stats;
CREATE TRIGGER update_lesson_stats_updated_at
    BEFORE UPDATE ON public.lesson_stats
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();