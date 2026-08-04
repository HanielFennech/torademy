/*
  # Add book_id to get_user_hazara_reminders

  Drops and recreates the function to include book_id in results so the
  frontend can build a minimal lesson object for navigation state.
*/

DROP FUNCTION IF EXISTS public.get_user_hazara_reminders(uuid, timestamp with time zone);

CREATE OR REPLACE FUNCTION public.get_user_hazara_reminders(p_user_id uuid, p_target_date timestamp with time zone)
 RETURNS TABLE(schedule_id uuid, lesson_id uuid, lesson_name text, book_id uuid, book_name text, revision_number integer, revision_date timestamp with time zone, days_since_initial integer)
 LANGUAGE plpgsql
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    hs.id as schedule_id,
    hs.lesson_id,
    l.name as lesson_name,
    b.id as book_id,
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
$function$;
