/*
  # Add language preference to user settings

  1. Changes
    - Add `language` column to `user_settings` table
    - Default value is 'fr' (French)
    - Allowed values are 'fr' and 'he'
    
  2. Security
    - Existing RLS policies apply
    - Users can only update their own language preference
*/

-- Add language column to user_settings table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_settings' AND column_name = 'language'
  ) THEN
    ALTER TABLE user_settings ADD COLUMN language text DEFAULT 'fr' CHECK (language IN ('fr', 'he'));
  END IF;
END $$;
