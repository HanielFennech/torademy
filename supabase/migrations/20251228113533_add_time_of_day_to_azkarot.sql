/*
  # Add Time of Day Fields to Azkarot Table

  1. Changes
    - Add `death_time` (text) - 'day' or 'evening' to determine Hebrew date
    - Add `burial_time` (text) - 'day' or 'evening' to determine Hebrew date
    
  2. Notes
    - In Jewish calendar, day starts at evening
    - If death/burial was in evening, Hebrew date is the next day
    - Default to 'day' for existing records
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'azkarot' AND column_name = 'death_time'
  ) THEN
    ALTER TABLE azkarot ADD COLUMN death_time text NOT NULL DEFAULT 'day' CHECK (death_time IN ('day', 'evening'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'azkarot' AND column_name = 'burial_time'
  ) THEN
    ALTER TABLE azkarot ADD COLUMN burial_time text NOT NULL DEFAULT 'day' CHECK (burial_time IN ('day', 'evening'));
  END IF;
END $$;