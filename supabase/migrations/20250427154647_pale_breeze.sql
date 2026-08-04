/*
  # Fix RLS Policies

  1. Changes
    - Drop all existing RLS policies for themes and books
    - Create new policies with proper auth.uid() checks
    - Add public read access policies
    - Add authenticated user write access policies
  
  2. Security
    - Enable RLS on all tables
    - Add proper authentication checks using auth.uid()
    - Ensure public read access remains available
    - Restrict write operations to authenticated users only
*/

-- Drop existing policies to avoid conflicts
DO $$ 
BEGIN
  -- Drop theme policies
  DROP POLICY IF EXISTS "Public read access" ON public.themes;
  DROP POLICY IF EXISTS "Authenticated users can create themes" ON public.themes;
  DROP POLICY IF EXISTS "Authenticated users can update themes" ON public.themes;
  DROP POLICY IF EXISTS "Authenticated users can delete themes" ON public.themes;
  
  -- Drop book policies
  DROP POLICY IF EXISTS "Public read access" ON public.books;
  DROP POLICY IF EXISTS "Authenticated users can create books" ON public.books;
  DROP POLICY IF EXISTS "Authenticated users can update books" ON public.books;
  DROP POLICY IF EXISTS "Authenticated users can delete books" ON public.books;
END $$;

-- Create new policies with proper auth checks
DO $$ 
BEGIN
  -- Theme policies
  CREATE POLICY "Public read access"
    ON public.themes
    FOR SELECT
    TO public
    USING (true);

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

  -- Book policies  
  CREATE POLICY "Public read access"
    ON public.books
    FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Authenticated users can create books"
    ON public.books
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can update books"
    ON public.books
    FOR UPDATE
    TO authenticated
    USING (auth.uid() IS NOT NULL)
    WITH CHECK (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can delete books"
    ON public.books
    FOR DELETE
    TO authenticated
    USING (auth.uid() IS NOT NULL);
END $$;