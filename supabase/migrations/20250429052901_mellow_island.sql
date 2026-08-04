/*
  # Fix theme image column name
  
  1. Changes
    - Rename imageUrl column to image_url to match snake_case convention
    - Handle case where column may not exist
    
  2. Notes
    - Uses safe migration pattern with existence checks
    - Preserves existing data
*/

DO $$ 
BEGIN
  -- First check if the old column exists
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'themes' 
    AND column_name = 'imageUrl'
  ) THEN
    -- Rename old column to new name
    ALTER TABLE themes RENAME COLUMN "imageUrl" TO image_url;
  END IF;

  -- If neither column exists, create the new one
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'themes' 
    AND column_name = 'image_url'
  ) THEN
    ALTER TABLE themes ADD COLUMN image_url text;
  END IF;
END $$;