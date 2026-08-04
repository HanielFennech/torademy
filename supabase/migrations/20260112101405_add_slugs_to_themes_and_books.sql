/*
  # Add URL-friendly slugs to themes and books

  1. Changes
    - Add `slug` column to `themes` table (unique, not null after population)
    - Add `slug` column to `books` table (unique, not null after population)
    - Generate slugs from existing names using a slug generation function
    - Create indexes for fast slug lookups

  2. SEO Benefits
    - Human-readable URLs (/book/zevahim instead of /book/uuid)
    - Keywords in URL improve search rankings
    - Better click-through rates in search results
    - Easier to share and remember

  3. Implementation Details
    - Slugs are generated from the name field
    - Special characters are removed
    - Spaces become hyphens
    - Duplicates get numbered suffixes
*/

-- Create a function to generate slugs from text
CREATE OR REPLACE FUNCTION generate_slug(text_input TEXT)
RETURNS TEXT AS $$
DECLARE
  slug TEXT;
BEGIN
  -- Convert to lowercase, replace spaces with hyphens
  slug := LOWER(TRIM(text_input));
  
  -- Replace accented characters with regular ones
  slug := TRANSLATE(slug, 
    'àáâãäåāăąèéêëēĕėęěìíîïìĩīĭòóôõöōŏőùúûüũūŭůçćĉċčñńņň',
    'aaaaaaaaaeeeeeeeeeiiiiiiiiooooooooouuuuuuuucccccnnnn'
  );
  
  -- Replace spaces and special characters with hyphens
  slug := REGEXP_REPLACE(slug, '[^a-z0-9\-]', '-', 'g');
  
  -- Replace multiple hyphens with single hyphen
  slug := REGEXP_REPLACE(slug, '-+', '-', 'g');
  
  -- Remove leading/trailing hyphens
  slug := TRIM(BOTH '-' FROM slug);
  
  RETURN slug;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Add slug column to themes (nullable initially)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'themes' AND column_name = 'slug'
  ) THEN
    ALTER TABLE themes ADD COLUMN slug TEXT;
  END IF;
END $$;

-- Add slug column to books (nullable initially)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'books' AND column_name = 'slug'
  ) THEN
    ALTER TABLE books ADD COLUMN slug TEXT;
  END IF;
END $$;

-- Generate unique slugs for themes
DO $$
DECLARE
  theme_record RECORD;
  base_slug TEXT;
  final_slug TEXT;
  counter INTEGER;
BEGIN
  FOR theme_record IN SELECT id, name FROM themes WHERE slug IS NULL ORDER BY name
  LOOP
    base_slug := generate_slug(theme_record.name);
    final_slug := base_slug;
    counter := 1;
    
    -- Ensure uniqueness by adding numbers if needed
    WHILE EXISTS (SELECT 1 FROM themes WHERE slug = final_slug AND id != theme_record.id) LOOP
      final_slug := base_slug || '-' || counter;
      counter := counter + 1;
    END LOOP;
    
    UPDATE themes SET slug = final_slug WHERE id = theme_record.id;
  END LOOP;
END $$;

-- Generate unique slugs for books
DO $$
DECLARE
  book_record RECORD;
  base_slug TEXT;
  final_slug TEXT;
  counter INTEGER;
BEGIN
  FOR book_record IN SELECT id, name FROM books WHERE slug IS NULL ORDER BY name
  LOOP
    base_slug := generate_slug(book_record.name);
    final_slug := base_slug;
    counter := 1;
    
    -- Ensure uniqueness by adding numbers if needed
    WHILE EXISTS (SELECT 1 FROM books WHERE slug = final_slug AND id != book_record.id) LOOP
      final_slug := base_slug || '-' || counter;
      counter := counter + 1;
    END LOOP;
    
    UPDATE books SET slug = final_slug WHERE id = book_record.id;
  END LOOP;
END $$;

-- Make slug columns NOT NULL after population
ALTER TABLE themes ALTER COLUMN slug SET NOT NULL;
ALTER TABLE books ALTER COLUMN slug SET NOT NULL;

-- Add unique constraints
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'themes_slug_key'
  ) THEN
    ALTER TABLE themes ADD CONSTRAINT themes_slug_key UNIQUE (slug);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'books_slug_key'
  ) THEN
    ALTER TABLE books ADD CONSTRAINT books_slug_key UNIQUE (slug);
  END IF;
END $$;

-- Create indexes for fast slug lookups
CREATE INDEX IF NOT EXISTS idx_themes_slug ON themes(slug);
CREATE INDEX IF NOT EXISTS idx_books_slug ON books(slug);

-- Create a trigger function to auto-generate slugs on insert/update
CREATE OR REPLACE FUNCTION set_slug_from_name()
RETURNS TRIGGER AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INTEGER;
  target_table TEXT;
BEGIN
  -- Only generate slug if it's empty
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    base_slug := generate_slug(NEW.name);
    final_slug := base_slug;
    counter := 1;
    
    target_table := TG_TABLE_NAME;
    
    -- Ensure uniqueness
    IF target_table = 'themes' THEN
      WHILE EXISTS (SELECT 1 FROM themes WHERE slug = final_slug AND id != NEW.id) LOOP
        final_slug := base_slug || '-' || counter;
        counter := counter + 1;
      END LOOP;
    ELSIF target_table = 'books' THEN
      WHILE EXISTS (SELECT 1 FROM books WHERE slug = final_slug AND id != NEW.id) LOOP
        final_slug := base_slug || '-' || counter;
        counter := counter + 1;
      END LOOP;
    END IF;
    
    NEW.slug := final_slug;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for auto-slug generation
DROP TRIGGER IF EXISTS themes_set_slug ON themes;
CREATE TRIGGER themes_set_slug
  BEFORE INSERT OR UPDATE OF name ON themes
  FOR EACH ROW
  EXECUTE FUNCTION set_slug_from_name();

DROP TRIGGER IF EXISTS books_set_slug ON books;
CREATE TRIGGER books_set_slug
  BEFORE INSERT OR UPDATE OF name ON books
  FOR EACH ROW
  EXECUTE FUNCTION set_slug_from_name();