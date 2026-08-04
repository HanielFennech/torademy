/*
  # Fix get_todays_lessons RPC function

  1. Function Updates
    - Drop and recreate the get_todays_lessons function
    - Fix the SELECT DISTINCT and ORDER BY issue
    - Ensure all ORDER BY columns are in the SELECT list

  2. Function Logic
    - Get today's lessons based on user's Seder Yomi subscription
    - Include progress information for each lesson
    - Return lessons with proper ordering
*/

-- Drop the existing function if it exists
DROP FUNCTION IF EXISTS get_todays_lessons(uuid);

-- Create the corrected function
CREATE OR REPLACE FUNCTION get_todays_lessons(user_id_param uuid)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  audio_url text,
  pdf_urls text[],
  text text,
  summary text,
  image_url text,
  author text,
  author_id uuid,
  book_id uuid,
  chapter_id uuid,
  "order" integer,
  created_at timestamptz,
  is_hidden boolean,
  book_name text,
  chapter_name text,
  is_completed boolean,
  completed_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_subscription record;
  today_day_of_week integer;
BEGIN
  -- Get the current day of week (0 = Sunday, 6 = Saturday)
  today_day_of_week := EXTRACT(DOW FROM CURRENT_DATE);
  
  -- Get user's subscription
  SELECT * INTO user_subscription
  FROM seder_yomi_subscriptions 
  WHERE user_id = user_id_param;
  
  -- If no subscription found, return empty result
  IF user_subscription IS NULL THEN
    RETURN;
  END IF;
  
  -- Check if today is a study day for the user
  IF NOT (today_day_of_week = ANY(user_subscription.study_days)) THEN
    RETURN;
  END IF;
  
  -- Return lessons based on subscription type
  IF user_subscription.type = 'custom' THEN
    -- For custom subscriptions, return lessons from selected books
    RETURN QUERY
    SELECT DISTINCT
      l.id,
      l.name,
      l.description,
      l.audio_url,
      l.pdf_urls,
      l.text,
      l.summary,
      l.image_url,
      l.author,
      l.author_id,
      l.book_id,
      l.chapter_id,
      l."order",
      l.created_at,
      l.is_hidden,
      b.name as book_name,
      c.name as chapter_name,
      CASE WHEN p.completed_at IS NOT NULL THEN true ELSE false END as is_completed,
      p.completed_at
    FROM lessons l
    JOIN books b ON l.book_id = b.id
    LEFT JOIN chapters c ON l.chapter_id = c.id
    LEFT JOIN seder_yomi_progress p ON (p.lesson_id = l.id AND p.subscription_id = user_subscription.id)
    WHERE l.book_id = ANY(user_subscription.book_ids)
      AND l.is_hidden = false
      AND b.is_hidden = false
    ORDER BY b.name, l."order", l.created_at;
    
  ELSE
    -- For classic subscriptions, use the classic_books configuration
    -- This is a placeholder - you may need to adjust based on your classic books logic
    RETURN QUERY
    SELECT DISTINCT
      l.id,
      l.name,
      l.description,
      l.audio_url,
      l.pdf_urls,
      l.text,
      l.summary,
      l.image_url,
      l.author,
      l.author_id,
      l.book_id,
      l.chapter_id,
      l."order",
      l.created_at,
      l.is_hidden,
      b.name as book_name,
      c.name as chapter_name,
      CASE WHEN p.completed_at IS NOT NULL THEN true ELSE false END as is_completed,
      p.completed_at
    FROM lessons l
    JOIN books b ON l.book_id = b.id
    LEFT JOIN chapters c ON l.chapter_id = c.id
    LEFT JOIN seder_yomi_progress p ON (p.lesson_id = l.id AND p.subscription_id = user_subscription.id)
    WHERE l.is_hidden = false
      AND b.is_hidden = false
      AND b.active_for_study_group = true
    ORDER BY b.name, l."order", l.created_at;
  END IF;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_todays_lessons(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION get_todays_lessons(uuid) TO anon;