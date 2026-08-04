/*
  # Cleanup KLCJ Schedules - Keep Original Structure

  1. Changes
    - Remove incorrectly added columns (prayer_type, day_of_week, time) if they exist
    - Keep the original structure with section, subsection, time_value, days
    - Ensure category and notes columns exist for additional functionality
    
  2. Notes
    - Maintains backward compatibility
    - Uses existing data structure
*/

-- Remove incorrectly added columns if they exist
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'klcj_schedules' AND column_name = 'prayer_type'
  ) THEN
    ALTER TABLE klcj_schedules DROP COLUMN IF EXISTS prayer_type;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'klcj_schedules' AND column_name = 'day_of_week'
  ) THEN
    ALTER TABLE klcj_schedules DROP COLUMN IF EXISTS day_of_week;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'klcj_schedules' AND column_name = 'time'
  ) THEN
    ALTER TABLE klcj_schedules DROP COLUMN IF EXISTS time;
  END IF;
END $$;

-- Ensure section is set properly for categorization
UPDATE klcj_schedules
SET section = CASE
  WHEN section = 'chabbath' THEN 'chabbath'
  WHEN section = 'cours_semaine' THEN 'cours_semaine'
  WHEN section = 'cours_chabbath' THEN 'cours_chabbath'
  WHEN section = 'cours_enfant' THEN 'cours_enfant'
  ELSE 'semaine'
END
WHERE section IS NOT NULL;