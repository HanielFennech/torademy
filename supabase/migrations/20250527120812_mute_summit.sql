/*
  # Fix get_todays_lessons function
  
  1. Changes
    - Drop existing function
    - Create new version with updated return type
    - Add proper type handling for timestamps
    
  2. Notes
    - Returns complete lesson information
    - Handles both classic and custom subscriptions
    - Includes completion status
*/

-- First drop the existing function
DROP FUNCTION IF EXISTS public.get_todays_lessons(uuid);

-- Create the new function with updated return type
CREATE FUNCTION public.get_todays_lessons(user_uuid uuid)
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
  "order" integer,
  created_at timestamptz,
  is_hidden boolean,
  completed_at timestamptz
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  WITH user_subscription AS (
    SELECT 
      s.id as subscription_id,
      s.type,
      s.book_ids,
      s.study_days
    FROM seder_yomi_subscriptions s
    WHERE s.user_id = user_uuid
  ),
  today_progress AS (
    SELECT 
      p.lesson_id,
      p.completed_at
    FROM seder_yomi_progress p
    JOIN user_subscription us ON p.subscription_id = us.subscription_id
  )
  SELECT 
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
    l."order",
    l.created_at,
    l.is_hidden,
    tp.completed_at
  FROM lessons l
  JOIN user_subscription us ON 
    CASE 
      WHEN us.type = 'classic' THEN true  -- All lessons for classic type
      WHEN us.type = 'custom' THEN l.book_id = ANY(us.book_ids)  -- Only selected books for custom type
    END
  LEFT JOIN today_progress tp ON l.id = tp.lesson_id
  WHERE 
    -- Check if today's day number (0-6) is in the study_days array
    EXTRACT(DOW FROM CURRENT_TIMESTAMP AT TIME ZONE 'UTC')::integer = ANY(us.study_days)
    AND (l.is_hidden IS NULL OR NOT l.is_hidden)
  ORDER BY l."order", l.created_at;
END;
$$;