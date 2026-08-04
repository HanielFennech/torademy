/*
  # Fix RLS policies for books table

  1. Changes
    - Drop existing book policies
    - Recreate book policies with proper auth checks
    
  2. Security
    - Maintain public read access
    - Add write access for authenticated users only
    - Ensure proper authentication checks
*/

-- Drop existing book policies
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Authenticated users can create books" ON public.books;
  DROP POLICY IF EXISTS "Authenticated users can update books" ON public.books;
  DROP POLICY IF EXISTS "Authenticated users can delete books" ON public.books;
  DROP POLICY IF EXISTS "Public read access" ON public.books;
END $$;

-- Create new book policies with proper auth checks
DO $$ 
BEGIN
  -- Public read access
  CREATE POLICY "Public read access"
    ON public.books
    FOR SELECT
    TO public
    USING (true);

  -- Write access for authenticated users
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