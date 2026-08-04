/*
  # Fix RLS policies for themes table

  1. Changes
    - Drop existing policies if they exist
    - Create new policies with proper auth checks
    - Add policies for all CRUD operations
    
  2. Security
    - Maintain public read access
    - Add write access for authenticated users only
    - Ensure proper auth.uid() checks
*/

-- Drop existing policies to avoid conflicts
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Public read access" ON public.themes;
  DROP POLICY IF EXISTS "Authenticated users can create themes" ON public.themes;
  DROP POLICY IF EXISTS "Authenticated users can update themes" ON public.themes;
  DROP POLICY IF EXISTS "Authenticated users can delete themes" ON public.themes;
END $$;

-- Create new policies with proper auth checks
DO $$ 
BEGIN
  -- Public read access
  CREATE POLICY "Public read access"
    ON public.themes
    FOR SELECT
    TO public
    USING (true);

  -- Write access for authenticated users
  CREATE POLICY "Authenticated users can create themes"
    ON public.themes
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can update themes"
    ON public.themes
    FOR UPDATE
    TO authenticated
    USING (auth.uid() IS NOT NULL)
    WITH CHECK (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can delete themes"
    ON public.themes
    FOR DELETE
    TO authenticated
    USING (auth.uid() IS NOT NULL);
END $$;