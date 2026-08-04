/*
  # Fix study group policies to allow public access
  
  1. Changes
    - Update RLS policies for study groups and related tables
    - Allow public read access to study groups and members
    - Maintain write protection for authenticated users
    
  2. Security
    - Public can view study groups and members
    - Only authenticated users can join groups and mark progress
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Public read access" ON public.study_groups;
DROP POLICY IF EXISTS "Public read access" ON public.study_group_members;
DROP POLICY IF EXISTS "Public read access" ON public.lesson_progress;

-- Create new policies for public access
CREATE POLICY "Public read access"
  ON public.study_groups
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public read access"
  ON public.study_group_members
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public read access"
  ON public.lesson_progress
  FOR SELECT
  TO public
  USING (true);

-- Update insert policies to require authentication
CREATE POLICY "Authenticated users can join groups"
  ON public.study_group_members
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can mark progress"
  ON public.lesson_progress
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);