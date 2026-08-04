/*
  # Update study group policies to allow public access
  
  1. Changes
    - Drop existing policies
    - Add new policies allowing public access
    - Remove authentication requirements
    
  2. Security
    - Allow public access to study groups
    - Allow anyone to join groups and mark progress
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Public read access" ON public.study_groups;
DROP POLICY IF EXISTS "Public insert access" ON public.study_groups;
DROP POLICY IF EXISTS "Public read access" ON public.study_group_members;
DROP POLICY IF EXISTS "Public insert access" ON public.study_group_members;
DROP POLICY IF EXISTS "Public read access" ON public.lesson_progress;
DROP POLICY IF EXISTS "Public insert access" ON public.lesson_progress;

-- Create new policies for public access
CREATE POLICY "Public read access"
  ON public.study_groups
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public insert access"
  ON public.study_groups
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public read access"
  ON public.study_group_members
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public insert access"
  ON public.study_group_members
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public read access"
  ON public.lesson_progress
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public insert access"
  ON public.lesson_progress
  FOR INSERT
  TO public
  WITH CHECK (true);