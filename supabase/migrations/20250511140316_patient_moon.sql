/*
  # Fix study group member policies and clean duplicates
  
  1. Changes
    - Remove duplicate members before adding constraint
    - Update policies to allow public access
    - Add unique constraint after cleanup
    
  2. Security
    - Allow public read/write access
    - Prevent duplicate memberships
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Public read access" ON public.study_group_members;
DROP POLICY IF EXISTS "Public insert access" ON public.study_group_members;
DROP POLICY IF EXISTS "Authenticated users can join groups" ON public.study_group_members;

-- Create new policies for study group members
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

-- Clean up duplicate members before adding constraint
DELETE FROM public.study_group_members a
WHERE a.ctid <> (
  SELECT min(b.ctid)
  FROM public.study_group_members b
  WHERE a.group_id = b.group_id 
  AND a.name = b.name
);

-- Add unique constraint after cleanup
ALTER TABLE public.study_group_members
ADD CONSTRAINT study_group_members_group_id_name_key 
UNIQUE (group_id, name);