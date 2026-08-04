/*
  # Add image URL to themes

  1. Changes
    - Add `image_url` column to `themes` table to store theme images
    
  2. Notes
    - Column is nullable since not all themes may have images
    - Uses snake_case to match existing schema conventions
*/

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'themes' 
    AND column_name = 'image_url'
  ) THEN
    ALTER TABLE themes ADD COLUMN image_url text;
  END IF;
END $$;