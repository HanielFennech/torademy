-- Drop existing function
DROP FUNCTION IF EXISTS get_todays_lessons(uuid);

-- Create improved function that returns one lesson per book
CREATE OR REPLACE FUNCTION get_todays_lessons(user_id_param uuid)
RETURNS TABLE (
  lesson_id uuid,
  lesson_name text,
  book_name text,
  completed boolean
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  subscription_record record;
BEGIN
  -- Get user's subscription
  SELECT * INTO subscription_record
  FROM seder_yomi_subscriptions 
  WHERE user_id = user_id_param;
  
  -- If no subscription found, return empty
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  -- Check if today is a study day
  IF NOT (EXTRACT(DOW FROM CURRENT_DATE) = ANY(subscription_record.study_days)) THEN
    RETURN;
  END IF;
  
  -- Return one lesson per book from the subscription
  RETURN QUERY
  WITH book_selection AS (
    -- Get books based on subscription type
    SELECT 
      CASE 
        WHEN subscription_record.type = 'custom' THEN
          -- For custom subscriptions, use selected books
          unnest(subscription_record.book_ids)
        ELSE
          -- For classic subscriptions, use classic books
          CASE 
            WHEN subscription_record.classic_books->>'hokLeisrael' = 'true' THEN
              '49bab7c1-4100-4994-bf80-72ce37f12cf1'::uuid
          END
      END AS book_id
    WHERE subscription_record.type = 'custom' OR subscription_record.classic_books->>'hokLeisrael' = 'true'
  ),
  -- Get one lesson per book
  book_lessons AS (
    SELECT DISTINCT ON (l.book_id)
      l.id as lesson_id,
      l.name as lesson_name,
      b.name as book_name,
      CASE 
        WHEN p.completed_at IS NOT NULL THEN true 
        ELSE false 
      END as completed
    FROM lessons l
    JOIN books b ON l.book_id = b.id
    JOIN book_selection bs ON b.id = bs.book_id
    LEFT JOIN seder_yomi_progress p ON (
      p.lesson_id = l.id 
      AND p.subscription_id = subscription_record.id
    )
    ORDER BY l.book_id, l.order ASC
  )
  SELECT 
    bl.lesson_id,
    bl.lesson_name,
    bl.book_name,
    bl.completed
  FROM book_lessons bl
  ORDER BY bl.book_name;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION get_todays_lessons(uuid) TO authenticated;