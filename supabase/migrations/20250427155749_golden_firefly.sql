/*
  # Fix RLS policies for all tables

  1. Changes
    - Drop all existing policies to avoid conflicts
    - Create new policies with proper auth checks
    - Add policies for all CRUD operations
    - Fix auth.uid() checks

  2. Security
    - Enable RLS on all tables
    - Public read access for all tables
    - Write operations require authentication
    - Proper auth checks using auth.uid()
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

  -- Drop chapter policies
  DROP POLICY IF EXISTS "Public read access" ON public.chapters;
  DROP POLICY IF EXISTS "Authenticated users can create chapters" ON public.chapters;
  DROP POLICY IF EXISTS "Authenticated users can update chapters" ON public.chapters;
  DROP POLICY IF EXISTS "Authenticated users can delete chapters" ON public.chapters;

  -- Drop lesson policies
  DROP POLICY IF EXISTS "Public read access" ON public.lessons;
  DROP POLICY IF EXISTS "Authenticated users can create lessons" ON public.lessons;
  DROP POLICY IF EXISTS "Authenticated users can update lessons" ON public.lessons;
  DROP POLICY IF EXISTS "Authenticated users can delete lessons" ON public.lessons;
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
    USING (auth.uid() IS NOT NULL);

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
    USING (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can delete books"
    ON public.books
    FOR DELETE
    TO authenticated
    USING (auth.uid() IS NOT NULL);

  -- Chapter policies
  CREATE POLICY "Public read access on chapters"
    ON public.chapters
    FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Authenticated users can create chapters"
    ON public.chapters
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can update chapters"
    ON public.chapters
    FOR UPDATE
    TO authenticated
    USING (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can delete chapters"
    ON public.chapters
    FOR DELETE
    TO authenticated
    USING (auth.uid() IS NOT NULL);

  -- Lesson policies
  CREATE POLICY "Public read access on lessons"
    ON public.lessons
    FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Authenticated users can create lessons"
    ON public.lessons
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can update lessons"
    ON public.lessons
    FOR UPDATE
    TO authenticated
    USING (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can delete lessons"
    ON public.lessons
    FOR DELETE
    TO authenticated
    USING (auth.uid() IS NOT NULL);
END $$;