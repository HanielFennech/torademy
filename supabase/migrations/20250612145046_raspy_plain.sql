/*
  # Fix get_todays_lessons RPC function

  1. Problem
    - The existing get_todays_lessons function has a SQL error
    - "for SELECT DISTINCT, ORDER BY expressions must appear in select list"
    - This happens when using SELECT DISTINCT with ORDER BY on columns not in the SELECT list

  2. Solution
    - Drop and recreate the function with proper SQL syntax
    - Ensure all ORDER BY columns are included in the SELECT DISTINCT clause
    - Return today's lessons for a user based on their Seder Yomi subscription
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
  is_completed boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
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
    CASE 
      WHEN syp.completed_at IS NOT NULL THEN true 
      ELSE false 
    END as is_completed
  FROM lessons l
  JOIN books b ON l.book_id = b.id
  LEFT JOIN chapters c ON l.chapter_id = c.id
  JOIN seder_yomi_subscriptions sys ON sys.user_id = user_id_param
  LEFT JOIN seder_yomi_progress syp ON syp.lesson_id = l.id AND syp.subscription_id = sys.id
  WHERE 
    l.is_hidden = false
    AND b.active_for_study_group = true
    AND (
      -- For custom subscriptions, check if book is in the selected books
      (sys.type = 'custom' AND l.book_id = ANY(sys.book_ids))
      OR
      -- For classic subscriptions, use the classic_books configuration
      (sys.type = 'classic' AND sys.classic_books IS NOT NULL)
    )
    -- Only show lessons for today based on study days
    AND EXTRACT(DOW FROM CURRENT_DATE) = ANY(sys.study_days)
  ORDER BY 
    b.name,
    c."order" NULLS LAST,
    l."order";
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_todays_lessons(uuid) TO authenticated;