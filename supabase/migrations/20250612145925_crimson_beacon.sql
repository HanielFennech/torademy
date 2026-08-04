/*
  # Fix Seder Yomi to show one lesson per book

  1. Drop and recreate the get_todays_lessons function
  2. Ensure it returns only one lesson per book for today
  3. Add proper ordering and filtering
*/

-- Drop existing function
DROP FUNCTION IF EXISTS get_todays_lessons(uuid);

-- Create improved function that returns one lesson per book
CREATE OR REPLACE FUNCTION get_todays_lessons(user_id_param uuid)
RETURNS TABLE (
  lesson_id uuid,
  lesson_name text,
  book_id uuid,
  book_name text,
  completed boolean
) 
LANGUAGE plpgsql
AS $$
DECLARE
  current_day integer;
  subscription_record record;
BEGIN
  -- Get current day of week (0 = Sunday, 6 = Saturday)
  current_day := EXTRACT(DOW FROM CURRENT_DATE);
  
  -- Get user's subscription
  SELECT * INTO subscription_record
  FROM seder_yomi_subscriptions 
  WHERE user_id = user_id_param;
  
  -- If no subscription found, return empty
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  -- Check if today is a study day
  IF NOT (current_day = ANY(subscription_record.study_days)) THEN
    RETURN;
  END IF;
  
  -- Return one lesson per book from the subscription
  RETURN QUERY
  WITH book_lessons AS (
    SELECT DISTINCT ON (l.book_id)
      l.id as lesson_id,
      l.name as lesson_name,
      l.book_id,
      b.name as book_name,
      CASE 
        WHEN p.completed_at IS NOT NULL THEN true 
        ELSE false 
      END as completed
    FROM lessons l
    JOIN books b ON l.book_id = b.id
    LEFT JOIN seder_yomi_progress p ON (
      p.lesson_id = l.id 
      AND p.subscription_id = subscription_record.id
      AND DATE(p.completed_at) = CURRENT_DATE
    )
    WHERE l.book_id = ANY(subscription_record.book_ids)
    ORDER BY l.book_id, l.order ASC, l.created_at ASC
  )
  SELECT 
    bl.lesson_id,
    bl.lesson_name,
    bl.book_id,
    bl.book_name,
    bl.completed
  FROM book_lessons bl
  ORDER BY bl.book_name;
END;
$$;