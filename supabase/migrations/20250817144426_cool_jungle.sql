/*
  # Fix Hazara function overload ambiguity

  1. Remove duplicate function definitions
  2. Keep only one version with timestamp parameter
  3. Ensure proper date handling in the function
*/

-- Drop existing functions to avoid overload conflicts
DROP FUNCTION IF EXISTS public.get_user_hazara_reminders(uuid, date);
DROP FUNCTION IF EXISTS public.get_user_hazara_reminders(uuid, timestamp with time zone);
DROP FUNCTION IF EXISTS public.mark_hazara_revision_completed(uuid, uuid, integer);

-- Create the single get_user_hazara_reminders function
CREATE OR REPLACE FUNCTION public.get_user_hazara_reminders(
  p_user_id uuid,
  p_target_date timestamp with time zone
)
RETURNS TABLE (
  schedule_id uuid,
  lesson_id uuid,
  lesson_name text,
  book_name text,
  revision_number integer,
  revision_date timestamp with time zone,
  days_since_initial integer
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    hs.id as schedule_id,
    hs.lesson_id,
    l.name as lesson_name,
    b.name as book_name,
    CASE 
      WHEN NOT hs.revision_1_completed AND DATE(hs.revision_1_date) <= DATE(p_target_date) THEN 1
      WHEN NOT hs.revision_2_completed AND DATE(hs.revision_2_date) <= DATE(p_target_date) THEN 2
      WHEN NOT hs.revision_3_completed AND DATE(hs.revision_3_date) <= DATE(p_target_date) THEN 3
      WHEN NOT hs.revision_4_completed AND DATE(hs.revision_4_date) <= DATE(p_target_date) THEN 4
      WHEN NOT hs.revision_5_completed AND DATE(hs.revision_5_date) <= DATE(p_target_date) THEN 5
      ELSE NULL
    END as revision_number,
    CASE 
      WHEN NOT hs.revision_1_completed AND DATE(hs.revision_1_date) <= DATE(p_target_date) THEN hs.revision_1_date
      WHEN NOT hs.revision_2_completed AND DATE(hs.revision_2_date) <= DATE(p_target_date) THEN hs.revision_2_date
      WHEN NOT hs.revision_3_completed AND DATE(hs.revision_3_date) <= DATE(p_target_date) THEN hs.revision_3_date
      WHEN NOT hs.revision_4_completed AND DATE(hs.revision_4_date) <= DATE(p_target_date) THEN hs.revision_4_date
      WHEN NOT hs.revision_5_completed AND DATE(hs.revision_5_date) <= DATE(p_target_date) THEN hs.revision_5_date
      ELSE NULL
    END as revision_date,
    DATE(p_target_date) - DATE(hs.initial_completion_date) as days_since_initial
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
  ORDER BY 
    CASE 
      WHEN NOT hs.revision_1_completed AND DATE(hs.revision_1_date) <= DATE(p_target_date) THEN hs.revision_1_date
      WHEN NOT hs.revision_2_completed AND DATE(hs.revision_2_date) <= DATE(p_target_date) THEN hs.revision_2_date
      WHEN NOT hs.revision_3_completed AND DATE(hs.revision_3_date) <= DATE(p_target_date) THEN hs.revision_3_date
      WHEN NOT hs.revision_4_completed AND DATE(hs.revision_4_date) <= DATE(p_target_date) THEN hs.revision_4_date
      WHEN NOT hs.revision_5_completed AND DATE(hs.revision_5_date) <= DATE(p_target_date) THEN hs.revision_5_date
      ELSE NULL
    END ASC;
END;
$$;

-- Create the mark_hazara_revision_completed function
CREATE OR REPLACE FUNCTION public.mark_hazara_revision_completed(
  p_user_id uuid,
  p_schedule_id uuid,
  p_revision_number integer
)
RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
  v_updated_rows integer;
  v_is_complete boolean := false;
BEGIN
  -- Update the specific revision as completed
  UPDATE hazara_schedules 
  SET 
    revision_1_completed = CASE WHEN p_revision_number = 1 THEN true ELSE revision_1_completed END,
    revision_2_completed = CASE WHEN p_revision_number = 2 THEN true ELSE revision_2_completed END,
    revision_3_completed = CASE WHEN p_revision_number = 3 THEN true ELSE revision_3_completed END,
    revision_4_completed = CASE WHEN p_revision_number = 4 THEN true ELSE revision_4_completed END,
    revision_5_completed = CASE WHEN p_revision_number = 5 THEN true ELSE revision_5_completed END
  WHERE id = p_schedule_id 
    AND user_id = p_user_id;
  
  GET DIAGNOSTICS v_updated_rows = ROW_COUNT;
  
  -- Check if all revisions are now complete
  IF v_updated_rows > 0 THEN
    UPDATE hazara_schedules 
    SET is_complete = true
    WHERE id = p_schedule_id 
      AND user_id = p_user_id
      AND revision_1_completed = true
      AND revision_2_completed = true
      AND revision_3_completed = true
      AND revision_4_completed = true
      AND revision_5_completed = true;
    
    GET DIAGNOSTICS v_updated_rows = ROW_COUNT;
    v_is_complete := (v_updated_rows > 0);
  END IF;
  
  RETURN v_is_complete;
END;
$$;