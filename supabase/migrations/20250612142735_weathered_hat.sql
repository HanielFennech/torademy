/*
  # Fix ambiguous lesson_id column reference in get_todays_lessons function

  1. Problem
    - The get_todays_lessons RPC function has an ambiguous column reference to "lesson_id"
    - This occurs when multiple tables in a JOIN have the same column name
    - Need to explicitly qualify the column references with table aliases

  2. Solution
    - Drop and recreate the get_todays_lessons function
    - Add proper table aliases and qualify all column references
    - Ensure the function works with the seder_yomi_subscriptions and related tables
*/

-- Drop the existing function if it exists
DROP FUNCTION IF EXISTS get_todays_lessons(uuid);

-- Recreate the function with proper column qualification
CREATE OR REPLACE FUNCTION get_todays_lessons(user_id_param uuid)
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
  is_completed boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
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
    b.id as book_id,
    b.name as book_name,
    c.id as chapter_id,
    c.name as chapter_name,
    CASE 
      WHEN syp.lesson_id IS NOT NULL THEN true 
      ELSE false 
    END as is_completed
  FROM lessons l
  JOIN books b ON l.book_id = b.id
  LEFT JOIN chapters c ON l.chapter_id = c.id
  LEFT JOIN seder_yomi_subscriptions sys ON sys.user_id = user_id_param
  LEFT JOIN seder_yomi_progress syp ON syp.subscription_id = sys.id AND syp.lesson_id = l.id
  WHERE 
    l.is_hidden = false
    AND b.active_for_study_group = true
    AND (
      -- For custom subscriptions, check if book is in the user's selected books
      (sys.type = 'custom' AND b.id = ANY(sys.book_ids))
      OR
      -- For classic subscriptions, use the classic_books configuration
      (sys.type = 'classic' AND sys.classic_books IS NOT NULL)
    )
    -- Only show lessons for today based on study_days (0=Sunday, 1=Monday, etc.)
    AND EXTRACT(DOW FROM CURRENT_DATE) = ANY(sys.study_days)
  ORDER BY b.name, l.order;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_todays_lessons(uuid) TO authenticated;