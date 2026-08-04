/*
  # Add Hebrew translations to content tables

  1. Changes
    - Add Hebrew translation columns to books, lessons, chapters, authors, and themes tables
    - Columns: name_he, description_he, summary_he, text_he
    - All columns are optional (can be NULL)
    
  2. Notes
    - French content remains in the original columns (name, description, etc.)
    - Hebrew content goes in the new _he columns
    - If Hebrew translation is NULL, fallback to French
*/

-- Add Hebrew columns to books table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'name_he'
  ) THEN
    ALTER TABLE books ADD COLUMN name_he text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'books' AND column_name = 'description_he'
  ) THEN
    ALTER TABLE books ADD COLUMN description_he text;
  END IF;
END $$;

-- Add Hebrew columns to lessons table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lessons' AND column_name = 'name_he'
  ) THEN
    ALTER TABLE lessons ADD COLUMN name_he text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lessons' AND column_name = 'description_he'
  ) THEN
    ALTER TABLE lessons ADD COLUMN description_he text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lessons' AND column_name = 'summary_he'
  ) THEN
    ALTER TABLE lessons ADD COLUMN summary_he text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lessons' AND column_name = 'text_he'
  ) THEN
    ALTER TABLE lessons ADD COLUMN text_he text;
  END IF;
END $$;

-- Add Hebrew columns to chapters table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chapters' AND column_name = 'name_he'
  ) THEN
    ALTER TABLE chapters ADD COLUMN name_he text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chapters' AND column_name = 'description_he'
  ) THEN
    ALTER TABLE chapters ADD COLUMN description_he text;
  END IF;
END $$;

-- Add Hebrew columns to authors table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'authors' AND column_name = 'name_he'
  ) THEN
    ALTER TABLE authors ADD COLUMN name_he text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'authors' AND column_name = 'bio_he'
  ) THEN
    ALTER TABLE authors ADD COLUMN bio_he text;
  END IF;
END $$;

-- Add Hebrew columns to themes table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'themes' AND column_name = 'name_he'
  ) THEN
    ALTER TABLE themes ADD COLUMN name_he text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'themes' AND column_name = 'description_he'
  ) THEN
    ALTER TABLE themes ADD COLUMN description_he text;
  END IF;
END $$;
