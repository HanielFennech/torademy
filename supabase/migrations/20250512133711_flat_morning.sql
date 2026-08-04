/*
  # Fix lesson progress structure
  
  1. Changes
    - Drop and recreate lesson_progress table with proper structure
    - Add policies for public access
    - Ensure completed_at can be null
    
  2. Security
    - Enable RLS
    - Allow public access for read/write
*/

-- Drop and recreate lesson_progress table
DROP TABLE IF EXISTS public.lesson_progress CASCADE;

CREATE TABLE public.lesson_progress (
  group_id uuid REFERENCES public.study_groups(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE,
  member_id uuid REFERENCES public.study_group_members(id) ON DELETE CASCADE,
  completed_at timestamptz DEFAULT NULL,
  PRIMARY KEY (group_id, lesson_id, member_id)
);

-- Enable RLS
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;

-- Create policies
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