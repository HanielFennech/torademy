/*
  # Fix get_active_dedication function with proper type casting

  1. Changes
    - Drop and recreate get_active_dedication function
    - Cast all text fields properly
*/

DROP FUNCTION IF EXISTS get_active_dedication(uuid);

CREATE OR REPLACE FUNCTION get_active_dedication(p_lesson_id uuid)
RETURNS TABLE (
  id uuid,
  lesson_id uuid,
  user_id uuid,
  user_name text,
  dedication_type text,
  recipient_name text,
  custom_message text,
  starts_at timestamptz,
  ends_at timestamptz,
  total_views integer,
  total_sparks integer,
  goal integer,
  goal_reached_at timestamptz,
  time_remaining interval
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ld.id,
    ld.lesson_id,
    ld.user_id,
    COALESCE(up.email::text, 'Anonyme'::text) as user_name,
    ld.dedication_type::text,
    ld.recipient_name::text,
    ld.custom_message::text,
    ld.starts_at,
    ld.ends_at,
    ld.total_views,
    ld.total_sparks,
    ld.goal,
    ld.goal_reached_at,
    (ld.ends_at - now()) as time_remaining
  FROM lesson_dedications ld
  LEFT JOIN user_profiles up ON up.id = ld.user_id
  WHERE ld.lesson_id = p_lesson_id
  AND ld.ends_at > now()
  ORDER BY ld.starts_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;