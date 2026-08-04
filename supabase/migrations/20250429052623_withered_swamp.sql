/*
  # Add image_url column to themes table

  1. Changes
    - Add `image_url` column to `themes` table
      - Type: text
      - Nullable: true
      - No default value

  2. Notes
    - Uses safe migration pattern with IF NOT EXISTS check
    - Maintains existing data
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