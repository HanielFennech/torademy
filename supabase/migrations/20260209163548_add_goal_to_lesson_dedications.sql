/*
  # Add Goal Field to Lesson Dedications

  1. Changes
    - Add `goal` field to `lesson_dedications` table to store participation goal
    - Add `goal_reached_at` timestamp to track when goal was achieved
    - Update the `get_active_dedication` function to include the new fields

  2. Details
    - `goal` (integer, nullable) - Target number of participation sparks
    - `goal_reached_at` (timestamp, nullable) - When the goal was reached
    - Default value is NULL (no goal set)

  3. Notes
    - Goals are optional
    - When total_sparks >= goal, goal_reached_at is automatically set
*/

-- Add goal field to lesson_dedications
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lesson_dedications' AND column_name = 'goal'
  ) THEN
    ALTER TABLE lesson_dedications ADD COLUMN goal integer DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lesson_dedications' AND column_name = 'goal_reached_at'
  ) THEN
    ALTER TABLE lesson_dedications ADD COLUMN goal_reached_at timestamptz DEFAULT NULL;
  END IF;
END $$;

-- Drop and recreate the get_active_dedication function to include goal fields
DROP FUNCTION IF EXISTS get_active_dedication(uuid);

CREATE FUNCTION get_active_dedication(p_lesson_id uuid)
RETURNS TABLE (
  id uuid,
  lesson_id uuid,
  user_id uuid,
  user_name text,
  dedication_type text,
  recipient_name text,
  custom_message text,
  total_views bigint,
  total_sparks bigint,
  time_remaining interval,
  created_at timestamptz,
  ends_at timestamptz,
  goal integer,
  goal_reached_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ld.id,
    ld.lesson_id,
    ld.user_id,
    COALESCE(up.display_name, 'Anonyme') as user_name,
    ld.dedication_type,
    ld.recipient_name,
    ld.custom_message,
    ld.total_views,
    ld.total_sparks,
    (ld.ends_at - NOW()) as time_remaining,
    ld.created_at,
    ld.ends_at,
    ld.goal,
    ld.goal_reached_at
  FROM lesson_dedications ld
  LEFT JOIN user_profiles up ON up.user_id = ld.user_id
  WHERE ld.lesson_id = p_lesson_id
    AND ld.ends_at > NOW()
  ORDER BY ld.created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql STABLE;

-- Create a trigger to automatically set goal_reached_at when goal is reached
CREATE OR REPLACE FUNCTION check_dedication_goal_reached()
RETURNS TRIGGER AS $$
BEGIN
  -- If goal is set and total_sparks reaches or exceeds goal, set goal_reached_at
  IF NEW.goal IS NOT NULL 
     AND NEW.total_sparks >= NEW.goal 
     AND OLD.goal_reached_at IS NULL 
     AND NEW.goal_reached_at IS NULL THEN
    NEW.goal_reached_at = NOW();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS trigger_check_dedication_goal ON lesson_dedications;

CREATE TRIGGER trigger_check_dedication_goal
  BEFORE UPDATE ON lesson_dedications
  FOR EACH ROW
  EXECUTE FUNCTION check_dedication_goal_reached();
