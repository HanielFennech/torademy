/*
  # Fix study group and lesson progress schema
  
  1. Changes
    - Simplify lesson_progress table structure
    - Add proper constraints and defaults
    - Fix policies for public access
    
  2. Security
    - Allow public access for study groups
    - Ensure data integrity with constraints
*/

-- Drop existing tables to start fresh
DROP TABLE IF EXISTS public.lesson_progress CASCADE;
DROP TABLE IF EXISTS public.study_group_members CASCADE;
DROP TABLE IF EXISTS public.study_groups CASCADE;

-- Recreate study_groups table
CREATE TABLE public.study_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid REFERENCES public.books(id) ON DELETE CASCADE,
  owner_name text NOT NULL,
  owner_email text NOT NULL,
  objective text,
  is_public boolean DEFAULT true,
  created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Recreate study_group_members table
CREATE TABLE public.study_group_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES public.study_groups(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text,
  joined_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(group_id, name)
);

-- Recreate lesson_progress table with simplified structure
CREATE TABLE public.lesson_progress (
  group_id uuid REFERENCES public.study_groups(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE,
  member_id uuid REFERENCES public.study_group_members(id) ON DELETE CASCADE,
  completed_at timestamptz DEFAULT NULL,
  PRIMARY KEY (group_id, lesson_id, member_id)
);

-- Enable RLS
ALTER TABLE public.study_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;

-- Create policies for study_groups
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

-- Create policies for study_group_members
CREATE POLICY "Public read access"
  ON public.study_group_members
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can join groups"
  ON public.study_group_members
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Create policies for lesson_progress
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