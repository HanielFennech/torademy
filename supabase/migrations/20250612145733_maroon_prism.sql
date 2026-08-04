/*
  # Fix get_todays_lessons RPC function

  1. Changes
    - Fixed SQL error with SELECT DISTINCT by ensuring all ORDER BY columns are in the select list
    - Simplified function to return one lesson per book for Seder Yomi
    - Added proper handling for both classic and custom subscription types
    - Improved completed status tracking
  
  2. Error Fixed
    - "for SELECT DISTINCT, ORDER BY expressions must appear in select list"
*/

-- Drop the existing function if it exists
DROP FUNCTION IF EXISTS get_todays_lessons(uuid);

-- Create the fixed function
CREATE OR REPLACE FUNCTION get_todays_lessons(user_id_param uuid)
RETURNS TABLE (
  lesson_id uuid,
  lesson_name text,
  book_id uuid,
  book_name text,
  completed boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  subscription_record RECORD;
  today_day_of_week integer;
BEGIN
  -- Get the current day of week (0 = Sunday, 6 = Saturday)
  today_day_of_week := EXTRACT(DOW FROM CURRENT_DATE);
  
  -- Get user's subscription
  SELECT * INTO subscription_record
  FROM seder_yomi_subscriptions 
  WHERE user_id = user_id_param;
  
  -- If no subscription found, return empty result
  IF subscription_record IS NULL THEN
    RETURN;
  END IF;
  
  -- Check if today is a study day for the user
  IF NOT (today_day_of_week = ANY(subscription_record.study_days)) THEN
    RETURN;
  END IF;
  
  -- Return exactly one lesson per book for today's study
  RETURN QUERY
  WITH book_selection AS (
    -- Get books based on subscription type
    SELECT b.id AS book_id
    FROM books b
    WHERE 
      CASE 
        -- For custom subscriptions, use selected books
        WHEN subscription_record.type = 'custom' THEN
          b.id = ANY(subscription_record.book_ids)
        
        -- For classic subscriptions, use classic books configuration
        ELSE
          (
            -- Hok Leisrael
            (b.id = '49bab7c1-4100-4994-bf80-72ce37f12cf1' AND 
             subscription_record.classic_books->>'hokLeisrael' = 'true')
            OR
            -- Michna Beroura
            (b.id = 'db1a3585-afa9-4ca0-8ef1-47abf31c74af' AND 
             subscription_record.classic_books->>'michnaBeroura' = 'true')
            OR
            -- Daf Yomi (books with the Daf Yomi theme)
            (EXISTS (
              SELECT 1 FROM book_themes bt 
              WHERE bt.book_id = b.id 
              AND bt.theme_id = 'd290f1ee-6c54-4b01-90e6-d701748f0851'
              AND subscription_record.classic_books->>'dafYomi' = 'true'
            ))
          )
      END
  ),
  -- Get one lesson per book
  book_lessons AS (
    SELECT DISTINCT ON (l.book_id)
      l.id AS lesson_id,
      l.name AS lesson_name,
      l.book_id,
      b.name AS book_name,
      ROW_NUMBER() OVER (PARTITION BY l.book_id ORDER BY l."order") AS rn
    FROM lessons l
    JOIN books b ON l.book_id = b.id
    JOIN book_selection bs ON b.id = bs.book_id
    WHERE l.is_hidden = false
    ORDER BY l.book_id, l."order"
  )
  SELECT 
    bl.lesson_id,
    bl.lesson_name,
    bl.book_id,
    bl.book_name,
    (sp.completed_at IS NOT NULL) AS completed
  FROM book_lessons bl
  LEFT JOIN seder_yomi_progress sp ON 
    sp.lesson_id = bl.lesson_id AND 
    sp.subscription_id = subscription_record.id
  WHERE bl.rn = 1
  ORDER BY bl.book_name;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_todays_lessons(uuid) TO authenticated;