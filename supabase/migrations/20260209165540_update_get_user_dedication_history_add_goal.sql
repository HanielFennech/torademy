/*
  # Update get_user_dedication_history function to include goal

  1. Changes
    - Drop and recreate get_user_dedication_history function
    - Add goal and goal_reached_at fields to return type
*/

DROP FUNCTION IF EXISTS get_user_dedication_history(uuid);

CREATE OR REPLACE FUNCTION get_user_dedication_history(p_user_id uuid)
RETURNS TABLE (
  id uuid,
  lesson_id uuid,
  lesson_name text,
  dedication_type text,
  recipient_name text,
  starts_at timestamptz,
  ends_at timestamptz,
  total_views integer,
  total_sparks integer,
  goal integer,
  goal_reached_at timestamptz,
  is_active boolean
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ld.id,
    ld.lesson_id,
    l.name as lesson_name,
    ld.dedication_type,
    ld.recipient_name,
    ld.starts_at,
    ld.ends_at,
    ld.total_views,
    ld.total_sparks,
    ld.goal,
    ld.goal_reached_at,
    ld.ends_at > now() as is_active
  FROM lesson_dedications ld
  LEFT JOIN lessons l ON l.id = ld.lesson_id
  WHERE ld.user_id = p_user_id
  ORDER BY ld.starts_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;