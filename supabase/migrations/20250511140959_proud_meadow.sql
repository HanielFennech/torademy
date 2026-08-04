/*
  # Fix study group progress tracking
  
  1. Changes
    - Add unique constraint on lesson_progress to prevent duplicates
    - Update policies to allow public access
    - Clean up any existing duplicate records
    
  2. Security
    - Maintain public access for study groups
    - Allow anyone to join groups and mark progress
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Public read access" ON public.lesson_progress;
DROP POLICY IF EXISTS "Public insert access" ON public.lesson_progress;
DROP POLICY IF EXISTS "Authenticated users can mark progress" ON public.lesson_progress;

-- Create new policies for lesson progress
CREATE POLICY "Public read access"
  ON public.lesson_progress
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can mark progress"
  ON public.lesson_progress
  FOR INSERT
  TO public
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

-- Add unique constraint to prevent duplicates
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