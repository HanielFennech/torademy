/*
  # Fix lesson progress tracking
  
  1. Changes
    - Add completed_at column to lesson_progress
    - Add unique constraint on (group_id, lesson_id, member_id)
    - Add policies for public access
    
  2. Security
    - Allow public read/write access to lesson_progress
    - Prevent duplicate progress records
*/

-- Add completed_at column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'lesson_progress' 
    AND column_name = 'completed_at'
  ) THEN
    ALTER TABLE public.lesson_progress
    ADD COLUMN completed_at timestamptz;
  END IF;
END $$;

-- Drop existing policies
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Public read access" ON public.lesson_progress;
  DROP POLICY IF EXISTS "Public insert access" ON public.lesson_progress;
  DROP POLICY IF EXISTS "Anyone can mark progress" ON public.lesson_progress;
END $$;

-- Create new policies
CREATE POLICY "Public read access"
  ON public.lesson_progress
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can mark progress"
  ON public.lesson_progress
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Clean up any duplicate progress records
DELETE FROM public.lesson_progress a
WHERE a.ctid <> (
  SELECT min(b.ctid)
  FROM public.lesson_progress b
  WHERE a.group_id = b.group_id 
  AND a.lesson_id = b.lesson_id
  AND a.member_id = b.member_id
);

-- Add unique constraint if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.table_constraints 
    WHERE constraint_name = 'lesson_progress_unique'
  ) THEN
    ALTER TABLE public.lesson_progress
    ADD CONSTRAINT lesson_progress_unique 
    UNIQUE (group_id, lesson_id, member_id);
  END IF;
END $$;