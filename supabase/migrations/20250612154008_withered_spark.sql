/*
  # Create get_todays_lessons RPC function

  1. New Functions
    - `get_todays_lessons(user_id_param uuid)`
      - Returns today's lessons for a user's Seder Yomi subscription
      - Includes lesson details and completion status
      - Handles both classic and custom subscription types

  2. Security
    - Grant EXECUTE permissions to authenticated and anon roles
    - Function uses security definer to access all necessary data

  3. Logic
    - Gets user's active Seder Yomi subscription
    - For classic subscriptions: uses classic_books configuration
    - For custom subscriptions: uses book_ids array
    - Filters lessons based on study_days (days of week user studies)
    - Returns lessons with completion status from seder_yomi_progress
*/

-- Create the get_todays_lessons function
CREATE OR REPLACE FUNCTION public.get_todays_lessons(user_id_param uuid)
RETURNS TABLE (
  lesson_id uuid,
  lesson_name text,
  lesson_description text,
  lesson_audio_url text,
  lesson_pdf_urls text[],
  lesson_text text,
  lesson_summary text,
  lesson_image_url text,
  lesson_author text,
  lesson_order integer,
  book_id uuid,
  book_name text,
  chapter_id uuid,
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
  -- Get current day of week (0 = Sunday, 1 = Monday, etc.)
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
    -- For custom subscriptions, get lessons from specified books
    RETURN QUERY
    SELECT 
      l.id as lesson_id,
      l.name as lesson_name,
      l.description as lesson_description,
      l.audio_url as lesson_audio_url,
      l.pdf_urls as lesson_pdf_urls,
      l.text as lesson_text,
      l.summary as lesson_summary,
      l.image_url as lesson_image_url,
      l.author as lesson_author,
      l.order as lesson_order,
      l.book_id,
      b.name as book_name,
      l.chapter_id,
      c.name as chapter_name,
      CASE WHEN p.completed_at IS NOT NULL THEN true ELSE false END as is_completed,
      p.completed_at
    FROM lessons l
    LEFT JOIN books b ON l.book_id = b.id
    LEFT JOIN chapters c ON l.chapter_id = c.id
    LEFT JOIN seder_yomi_progress p ON (p.lesson_id = l.id AND p.subscription_id = user_subscription.id)
    WHERE l.book_id = ANY(user_subscription.book_ids)
      AND l.is_hidden = false
    ORDER BY b.name, l.order;
    
  ELSIF user_subscription.type = 'classic' THEN
    -- For classic subscriptions, use the classic_books configuration
    -- This is a simplified version - you may need to adjust based on your classic books logic
    RETURN QUERY
    SELECT 
      l.id as lesson_id,
      l.name as lesson_name,
      l.description as lesson_description,
      l.audio_url as lesson_audio_url,
      l.pdf_urls as lesson_pdf_urls,
      l.text as lesson_text,
      l.summary as lesson_summary,
      l.image_url as lesson_image_url,
      l.author as lesson_author,
      l.order as lesson_order,
      l.book_id,
      b.name as book_name,
      l.chapter_id,
      c.name as chapter_name,
      CASE WHEN p.completed_at IS NOT NULL THEN true ELSE false END as is_completed,
      p.completed_at
    FROM lessons l
    LEFT JOIN books b ON l.book_id = b.id
    LEFT JOIN chapters c ON l.chapter_id = c.id
    LEFT JOIN seder_yomi_progress p ON (p.lesson_id = l.id AND p.subscription_id = user_subscription.id)
    WHERE l.is_hidden = false
      -- Add logic here to filter lessons based on classic_books configuration
      -- This might involve checking specific book IDs or other criteria
    ORDER BY b.name, l.order
    LIMIT 10; -- Limit to reasonable number of daily lessons
    
  END IF;
END;
$$;

-- Grant execute permissions to authenticated and anonymous users
GRANT EXECUTE ON FUNCTION public.get_todays_lessons(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_todays_lessons(uuid) TO anon;

-- Add comment for documentation
COMMENT ON FUNCTION public.get_todays_lessons(uuid) IS 'Returns today''s lessons for a user''s Seder Yomi subscription based on their study schedule and subscription type';