/*
  # Add RLS policies safely

  1. Changes
    - Add policies for themes and books tables if they don't exist
    - Use DO blocks to check for existing policies before creation
    
  2. Security
    - Maintain existing policies if already present
    - Add missing policies for full CRUD operations
*/

DO $$ 
BEGIN
  -- Themes policies
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'themes' AND policyname = 'Authenticated users can create themes'
  ) THEN
    create policy "Authenticated users can create themes"
      on public.themes
      for insert
      to authenticated
      with check (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'themes' AND policyname = 'Authenticated users can update themes'
  ) THEN
    create policy "Authenticated users can update themes"
      on public.themes
      for update
      to authenticated
      using (true)
      with check (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'themes' AND policyname = 'Authenticated users can delete themes'
  ) THEN
    create policy "Authenticated users can delete themes"
      on public.themes
      for delete
      to authenticated
      using (true);
  END IF;

  -- Books policies
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'books' AND policyname = 'Authenticated users can create books'
  ) THEN
    create policy "Authenticated users can create books"
      on public.books
      for insert
      to authenticated
      with check (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'books' AND policyname = 'Authenticated users can update books'
  ) THEN
    create policy "Authenticated users can update books"
      on public.books
      for update
      to authenticated
      using (true)
      with check (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'books' AND policyname = 'Authenticated users can delete books'
  ) THEN
    create policy "Authenticated users can delete books"
      on public.books
      for delete
      to authenticated
      using (true);
  END IF;
END $$;