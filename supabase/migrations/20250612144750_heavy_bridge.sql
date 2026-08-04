/*
  # Debug and fix Seder Yomi function

  1. Add debugging to the get_todays_lessons function
  2. Ensure proper progress tracking
  3. Fix any issues with lesson retrieval
*/

-- Drop and recreate the function with better debugging
DROP FUNCTION IF EXISTS get_todays_lessons(uuid);

CREATE OR REPLACE FUNCTION get_todays_lessons(user_id_param uuid)
RETURNS TABLE (
  lesson_id uuid,
  lesson_name text,
  book_name text,
  book_id uuid,
  completed boolean
) 
LANGUAGE plpgsql
AS $$
DECLARE
  subscription_record RECORD;
  current_day integer;
  debug_info text := '';
BEGIN
  -- Get current day of week (0 = Sunday, 6 = Saturday)
  current_day := EXTRACT(DOW FROM CURRENT_DATE);
  
  -- Get user subscription
  SELECT * INTO subscription_record
  FROM seder_yomi_subscriptions 
  WHERE user_id = user_id_param;
  
  -- Debug: Log subscription info
  debug_info := format('User: %s, Subscription found: %s, Type: %s, Study days: %s', 
    user_id_param, 
    subscription_record.id IS NOT NULL,
    subscription_record.type,
    subscription_record.study_days::text
  );
  RAISE NOTICE 'Debug: %', debug_info;
  
  IF subscription_record.id IS NULL THEN
    RAISE NOTICE 'No subscription found for user %', user_id_param;
    RETURN;
  END IF;
  
  -- Check if today is a study day
  IF NOT (current_day = ANY(subscription_record.study_days)) THEN
    RAISE NOTICE 'Today (%) is not a study day for user %', current_day, user_id_param;
    RETURN;
  END IF;
  
  -- For classic mode
  IF subscription_record.type = 'classic' THEN
    RAISE NOTICE 'Processing classic mode for user %', user_id_param;
    
    -- Return lessons from classic books
    RETURN QUERY
    SELECT DISTINCT
      l.id as lesson_id,
      l.name as lesson_name,
      b.name as book_name,
      b.id as book_id,
      (sp.completed_at IS NOT NULL) as completed
    FROM lessons l
    JOIN books b ON l.book_id = b.id
    LEFT JOIN seder_yomi_progress sp ON (
      sp.lesson_id = l.id 
      AND sp.subscription_id = subscription_record.id
    )
    WHERE b.id = ANY(subscription_record.book_ids)
    ORDER BY b.name, l.order
    LIMIT 10; -- Limit to avoid too many lessons
    
  -- For custom mode  
  ELSIF subscription_record.type = 'custom' THEN
    RAISE NOTICE 'Processing custom mode for user %', user_id_param;
    
    RETURN QUERY
    SELECT DISTINCT
      l.id as lesson_id,
      l.name as lesson_name,
      b.name as book_name,
      b.id as book_id,
      (sp.completed_at IS NOT NULL) as completed
    FROM lessons l
    JOIN books b ON l.book_id = b.id
    LEFT JOIN seder_yomi_progress sp ON (
      sp.lesson_id = l.id 
      AND sp.subscription_id = subscription_record.id
    )
    WHERE b.id = ANY(subscription_record.book_ids)
    ORDER BY b.name, l.order
    LIMIT 10; -- Limit to avoid too many lessons
  END IF;
  
  RAISE NOTICE 'Function completed for user %', user_id_param;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION get_todays_lessons(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION get_todays_lessons(uuid) TO anon;