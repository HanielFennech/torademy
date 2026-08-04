/*
  # Add slug to study_groups

  1. Changes
    - Add `slug` column to `study_groups` table
    - Create unique index on `slug`
    - Generate slugs for existing study groups based on objective and owner name
    - Add trigger to auto-generate slug on insert

  2. Notes
    - Slugs will be unique and URL-friendly
    - Existing groups will get slugs generated from their objective
    - New groups will automatically get slugs
*/

-- Add slug column
ALTER TABLE study_groups 
ADD COLUMN IF NOT EXISTS slug TEXT;

-- Generate slugs for existing study groups
UPDATE study_groups
SET slug = LOWER(
  REGEXP_REPLACE(
    REGEXP_REPLACE(
      REGEXP_REPLACE(
        COALESCE(objective, 'groupe') || '-' || COALESCE(owner_name, 'anonyme'),
        '[àáâãäå]', 'a', 'g'
      ),
      '[èéêë]', 'e', 'g'
    ),
    '[^a-z0-9]+', '-', 'g'
  )
) || '-' || SUBSTRING(id::text, 1, 8)
WHERE slug IS NULL;

-- Create unique index on slug
CREATE UNIQUE INDEX IF NOT EXISTS study_groups_slug_idx ON study_groups(slug);

-- Create function to generate slug
CREATE OR REPLACE FUNCTION generate_study_group_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL THEN
    NEW.slug := LOWER(
      REGEXP_REPLACE(
        REGEXP_REPLACE(
          REGEXP_REPLACE(
            COALESCE(NEW.objective, 'groupe') || '-' || COALESCE(NEW.owner_name, 'anonyme'),
            '[àáâãäå]', 'a', 'g'
          ),
          '[èéêë]', 'e', 'g'
        ),
        '[^a-z0-9]+', '-', 'g'
      )
    ) || '-' || SUBSTRING(NEW.id::text, 1, 8);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-generating slug
DROP TRIGGER IF EXISTS study_groups_slug_trigger ON study_groups;
CREATE TRIGGER study_groups_slug_trigger
  BEFORE INSERT ON study_groups
  FOR EACH ROW
  EXECUTE FUNCTION generate_study_group_slug();