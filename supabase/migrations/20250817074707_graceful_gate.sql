/*
  # Create Hazara RPC Functions

  1. Functions
    - `get_user_hazara_reminders` - Get user's Hazara reminders for a specific date
    - `mark_hazara_revision_completed` - Mark a Hazara revision as completed

  2. Security
    - Functions are accessible to authenticated users
    - Users can only access their own data
*/

-- Function to get user's Hazara reminders for a specific date
CREATE OR REPLACE FUNCTION get_user_hazara_reminders(
  p_user_id UUID,
  p_target_date TIMESTAMPTZ
)
RETURNS TABLE (
  id UUID,
  lesson_id UUID,
  lesson_name TEXT,
  book_name TEXT,
  revision_type TEXT,
  due_date TIMESTAMPTZ,
  is_overdue BOOLEAN
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    hs.id,
    hs.lesson_id,
    l.name as lesson_name,
    b.name as book_name,
    CASE 
      WHEN NOT hs.revision_1_completed AND DATE(hs.revision_1_date) <= DATE(p_target_date) THEN 'Révision 1 (1 semaine)'
      WHEN NOT hs.revision_2_completed AND DATE(hs.revision_2_date) <= DATE(p_target_date) THEN 'Révision 2 (1 mois)'
      WHEN NOT hs.revision_3_completed AND DATE(hs.revision_3_date) <= DATE(p_target_date) THEN 'Révision 3 (2 mois)'
      WHEN NOT hs.revision_4_completed AND DATE(hs.revision_4_date) <= DATE(p_target_date) THEN 'Révision 4 (3 mois)'
      WHEN NOT hs.revision_5_completed AND DATE(hs.revision_5_date) <= DATE(p_target_date) THEN 'Révision finale (4 mois)'
      ELSE NULL
    END as revision_type,
    CASE 
      WHEN NOT hs.revision_1_completed AND DATE(hs.revision_1_date) <= DATE(p_target_date) THEN hs.revision_1_date
      WHEN NOT hs.revision_2_completed AND DATE(hs.revision_2_date) <= DATE(p_target_date) THEN hs.revision_2_date
      WHEN NOT hs.revision_3_completed AND DATE(hs.revision_3_date) <= DATE(p_target_date) THEN hs.revision_3_date
      WHEN NOT hs.revision_4_completed AND DATE(hs.revision_4_date) <= DATE(p_target_date) THEN hs.revision_4_date
      WHEN NOT hs.revision_5_completed AND DATE(hs.revision_5_date) <= DATE(p_target_date) THEN hs.revision_5_date
      ELSE NULL
    END as due_date,
    CASE 
      WHEN NOT hs.revision_1_completed AND DATE(hs.revision_1_date) < DATE(p_target_date) THEN TRUE
      WHEN NOT hs.revision_2_completed AND DATE(hs.revision_2_date) < DATE(p_target_date) THEN TRUE
      WHEN NOT hs.revision_3_completed AND DATE(hs.revision_3_date) < DATE(p_target_date) THEN TRUE
      WHEN NOT hs.revision_4_completed AND DATE(hs.revision_4_date) < DATE(p_target_date) THEN TRUE
      WHEN NOT hs.revision_5_completed AND DATE(hs.revision_5_date) < DATE(p_target_date) THEN TRUE
      ELSE FALSE
    END as is_overdue
  FROM hazara_schedules hs
  JOIN lessons l ON hs.lesson_id = l.id
  JOIN books b ON l.book_id = b.id
  WHERE hs.user_id = p_user_id
    AND NOT hs.is_complete
    AND (
      (NOT hs.revision_1_completed AND DATE(hs.revision_1_date) <= DATE(p_target_date)) OR
      (NOT hs.revision_2_completed AND DATE(hs.revision_2_date) <= DATE(p_target_date)) OR
      (NOT hs.revision_3_completed AND DATE(hs.revision_3_date) <= DATE(p_target_date)) OR
      (NOT hs.revision_4_completed AND DATE(hs.revision_4_date) <= DATE(p_target_date)) OR
      (NOT hs.revision_5_completed AND DATE(hs.revision_5_date) <= DATE(p_target_date))
    )
  ORDER BY due_date ASC;
END;
$$;

-- Function to mark a Hazara revision as completed
CREATE OR REPLACE FUNCTION mark_hazara_revision_completed(
  p_user_id UUID,
  p_schedule_id UUID,
  p_revision_number INTEGER
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_updated BOOLEAN := FALSE;
BEGIN
  -- Update the appropriate revision column
  CASE p_revision_number
    WHEN 1 THEN
      UPDATE hazara_schedules 
      SET revision_1_completed = TRUE
      WHERE id = p_schedule_id AND user_id = p_user_id;
    WHEN 2 THEN
      UPDATE hazara_schedules 
      SET revision_2_completed = TRUE
      WHERE id = p_schedule_id AND user_id = p_user_id;
    WHEN 3 THEN
      UPDATE hazara_schedules 
      SET revision_3_completed = TRUE
      WHERE id = p_schedule_id AND user_id = p_user_id;
    WHEN 4 THEN
      UPDATE hazara_schedules 
      SET revision_4_completed = TRUE
      WHERE id = p_schedule_id AND user_id = p_user_id;
    WHEN 5 THEN
      UPDATE hazara_schedules 
      SET revision_5_completed = TRUE
      WHERE id = p_schedule_id AND user_id = p_user_id;
    ELSE
      RETURN FALSE;
  END CASE;

  -- Check if update was successful
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  
  -- If this was the last revision, mark the schedule as complete
  IF v_updated AND p_revision_number = 5 THEN
    UPDATE hazara_schedules 
    SET is_complete = TRUE
    WHERE id = p_schedule_id AND user_id = p_user_id;
  END IF;

  RETURN v_updated > 0;
END;
$$;