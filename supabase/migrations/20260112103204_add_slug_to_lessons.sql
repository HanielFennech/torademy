/*
  # Add slug to lessons table

  1. Changes
    - Add `slug` column to `lessons` table (text, unique, nullable initially)
    - Add index on slug for faster lookups
    - Generate unique slugs for existing lessons from their names
  
  2. Security
    - No RLS changes needed (existing policies apply)
*/

-- Add slug column to lessons table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lessons' AND column_name = 'slug'
  ) THEN
    ALTER TABLE lessons ADD COLUMN slug text;
  END IF;
END $$;

-- Create unique index on slug
CREATE UNIQUE INDEX IF NOT EXISTS lessons_slug_idx ON lessons(slug) WHERE slug IS NOT NULL;

-- Function to generate slug from text
CREATE OR REPLACE FUNCTION generate_slug(text_input text) RETURNS text AS $$
DECLARE
  slug text;
BEGIN
  -- Convert to lowercase, replace spaces with hyphens, remove special chars
  slug := lower(trim(text_input));
  slug := regexp_replace(slug, '[^a-z0-9\s-]', '', 'g');
  slug := regexp_replace(slug, '\s+', '-', 'g');
  slug := regexp_replace(slug, '-+', '-', 'g');
  RETURN slug;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Generate unique slugs for existing lessons
-- Use lesson order and a counter to make them unique
DO $$
DECLARE
  lesson_rec RECORD;
  base_slug text;
  final_slug text;
  counter integer;
BEGIN
  FOR lesson_rec IN 
    SELECT id, name, "order" 
    FROM lessons 
    WHERE slug IS NULL AND name IS NOT NULL
    ORDER BY created_at, id
  LOOP
    base_slug := generate_slug(lesson_rec.name);
    final_slug := base_slug;
    counter := 1;
    
    -- Check if slug exists and increment until we find a unique one
    WHILE EXISTS (SELECT 1 FROM lessons WHERE slug = final_slug) LOOP
      final_slug := base_slug || '-' || counter;
      counter := counter + 1;
    END LOOP;
    
    UPDATE lessons SET slug = final_slug WHERE id = lesson_rec.id;
  END LOOP;
END $$;