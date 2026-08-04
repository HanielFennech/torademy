/*
  # Fix schema and relationships
  
  1. Changes
    - Add missing columns with correct snake_case names
    - Create book_themes junction table if missing
    - Add proper foreign key constraints
    
  2. Security
    - Maintain existing RLS policies
    - Add RLS for book_themes table
*/

-- Add missing columns safely
DO $$ 
BEGIN
  -- Books table
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'books' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE books ADD COLUMN image_url text;
  END IF;

  -- Lessons table
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'lessons' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE lessons ADD COLUMN image_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'lessons' AND column_name = 'text'
  ) THEN
    ALTER TABLE lessons ADD COLUMN text text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'lessons' AND column_name = 'summary'
  ) THEN
    ALTER TABLE lessons ADD COLUMN summary text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'lessons' AND column_name = 'author_id'
  ) THEN
    ALTER TABLE lessons ADD COLUMN author_id uuid;
  END IF;
END $$;

-- Create book_themes junction table if it doesn't exist
CREATE TABLE IF NOT EXISTS book_themes (
  book_id uuid REFERENCES books(id) ON DELETE CASCADE,
  theme_id uuid REFERENCES themes(id) ON DELETE CASCADE,
  PRIMARY KEY (book_id, theme_id)
);

-- Enable RLS on book_themes
ALTER TABLE book_themes ENABLE ROW LEVEL SECURITY;

-- Add RLS policies for book_themes
DO $$ 
BEGIN
  -- Drop existing policies if they exist
  DROP POLICY IF EXISTS "Public read access" ON book_themes;
  DROP POLICY IF EXISTS "Authenticated users can manage book themes" ON book_themes;

  -- Create new policies
  CREATE POLICY "Public read access"
    ON book_themes
    FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Authenticated users can manage book themes"
    ON book_themes
    FOR ALL
    TO authenticated
    USING (auth.uid() IS NOT NULL)
    WITH CHECK (auth.uid() IS NOT NULL);
END $$;