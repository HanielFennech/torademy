/*
  # Fix study group member policies and constraints
  
  1. Changes
    - Drop existing policies if they exist
    - Clean up duplicate members
    - Add unique constraint for group_id and name
    
  2. Security
    - Allow public read access
    - Allow anyone to join groups
*/

-- Drop existing policies safely
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Public read access" ON public.study_group_members;
  DROP POLICY IF EXISTS "Public insert access" ON public.study_group_members;
  DROP POLICY IF EXISTS "Authenticated users can join groups" ON public.study_group_members;
  DROP POLICY IF EXISTS "Anyone can join groups" ON public.study_group_members;
END $$;

-- Create new policies for study group members
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'study_group_members' 
    AND policyname = 'Public read access'
  ) THEN
    CREATE POLICY "Public read access"
      ON public.study_group_members
      FOR SELECT
      TO public
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'study_group_members' 
    AND policyname = 'Anyone can join groups'
  ) THEN
    CREATE POLICY "Anyone can join groups"
      ON public.study_group_members
      FOR INSERT
      TO public
      WITH CHECK (true);
  END IF;
END $$;

-- Clean up duplicate members before adding constraint
DELETE FROM public.study_group_members a
WHERE a.ctid <> (
  SELECT min(b.ctid)
  FROM public.study_group_members b
  WHERE a.group_id = b.group_id 
  AND a.name = b.name
);

-- Add unique constraint if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.table_constraints 
    WHERE constraint_name = 'study_group_members_group_id_name_key'
  ) THEN
    ALTER TABLE public.study_group_members
    ADD CONSTRAINT study_group_members_group_id_name_key 
    UNIQUE (group_id, name);
  END IF;
END $$;