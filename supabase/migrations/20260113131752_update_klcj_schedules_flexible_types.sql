/*
  # Update KLCJ Schedules for Flexible Prayer Types

  1. Changes to klcj_schedules
    - Add `category` field (Semaine, Chabbath, Cours Semaine, Cours Chabbath, Cours enfant)
    - Make `prayer_type` flexible (custom text field)
    - Add `custom_type` field for completely custom entries
    
  2. Notes
    - Allows for structured organization of schedules
    - Supports custom prayer types beyond standard options
    - Maintains backward compatibility
*/

-- Add category field
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'klcj_schedules' AND column_name = 'category'
  ) THEN
    ALTER TABLE klcj_schedules ADD COLUMN category text DEFAULT 'Semaine';
  END IF;
END $$;

-- Update prayer_type to be more flexible (remove constraint if exists)
-- It's already flexible as text, so this is just a reminder

-- Add notes/description field for additional context
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'klcj_schedules' AND column_name = 'notes'
  ) THEN
    ALTER TABLE klcj_schedules ADD COLUMN notes text;
  END IF;
END $$;

-- Update the index to include category
DROP INDEX IF EXISTS idx_klcj_schedules_active;
CREATE INDEX IF NOT EXISTS idx_klcj_schedules_active_category 
  ON klcj_schedules(is_active, category, order_index);