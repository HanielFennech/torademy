/*
  # Fix RLS policies for themes table
  
  1. Changes
    - Drop existing policies before recreating them
    - Add policies for authenticated users to perform CRUD operations
    
  2. Security
    - Ensure authenticated users can create/update/delete themes
    - Use auth.uid() checks for authentication verification
*/

-- Drop existing policies to avoid conflicts
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Authenticated users can create themes" ON public.themes;
  DROP POLICY IF EXISTS "Authenticated users can update themes" ON public.themes;
  DROP POLICY IF EXISTS "Authenticated users can delete themes" ON public.themes;
END $$;

-- Add INSERT policy for authenticated users
CREATE POLICY "Authenticated users can create themes"
  ON public.themes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- Add UPDATE policy for authenticated users
CREATE POLICY "Authenticated users can update themes"
  ON public.themes FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- Add DELETE policy for authenticated users
CREATE POLICY "Authenticated users can delete themes"
  ON public.themes FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);