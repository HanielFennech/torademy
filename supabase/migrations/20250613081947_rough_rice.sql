-- Create a new function that properly filters lessons by date
CREATE OR REPLACE FUNCTION get_lessons_by_date(
  user_id_param uuid,
  target_date date DEFAULT CURRENT_DATE
)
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
  target_day_of_week integer := EXTRACT(DOW FROM target_date);
BEGIN
  -- Get user subscription
  SELECT * INTO subscription_record
  FROM seder_yomi_subscriptions 
  WHERE user_id = user_id_param;
  
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  -- Check if target day is a study day
  IF NOT (target_day_of_week = ANY(subscription_record.study_days)) THEN
    RETURN;
  END IF;
  
  -- For custom subscriptions
  IF subscription_record.type = 'custom' THEN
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
        END as completed,
        l.order,
        l.created_at
      FROM lessons l
      JOIN books b ON l.book_id = b.id
      LEFT JOIN seder_yomi_progress p ON (
        p.lesson_id = l.id 
        AND p.subscription_id = subscription_record.id
      )
      WHERE l.book_id = ANY(subscription_record.book_ids)
        AND l.is_hidden = false
      ORDER BY l.book_id, l.order, l.created_at
    )
    SELECT 
      bl.lesson_id,
      bl.lesson_name,
      bl.book_id,
      bl.book_name,
      bl.completed
    FROM book_lessons bl
    ORDER BY bl.book_name;
    
  -- For classic subscriptions
  ELSE
    -- Get one lesson from Daf Yomi theme (if enabled)
    IF subscription_record.classic_books->>'dafYomi' = 'true' THEN
      RETURN QUERY
      WITH daf_yomi_books AS (
        SELECT DISTINCT b.id as book_id, b.name as book_name
        FROM books b
        JOIN book_themes bt ON b.id = bt.book_id
        WHERE bt.theme_id = 'd290f1ee-6c54-4b01-90e6-d701748f0851'
        
        UNION
        
        SELECT DISTINCT child.id as book_id, child.name as book_name
        FROM books parent
        JOIN book_themes bt ON parent.id = bt.book_id
        JOIN books child ON child.parent_book_id = parent.id
        WHERE bt.theme_id = 'd290f1ee-6c54-4b01-90e6-d701748f0851'
      ),
      daf_yomi_lesson AS (
        SELECT l.id, l.name, dyb.book_name, dyb.book_id
        FROM lessons l
        JOIN daf_yomi_books dyb ON l.book_id = dyb.book_id
        WHERE DATE(l.created_at) = target_date
        ORDER BY l.created_at DESC
        LIMIT 1
      )
      SELECT 
        dyl.id,
        dyl.name,
        dyl.book_id,
        dyl.book_name,
        EXISTS(
          SELECT 1 FROM seder_yomi_progress syp 
          WHERE syp.subscription_id = subscription_record.id 
          AND syp.lesson_id = dyl.id 
          AND syp.completed_at IS NOT NULL
        ) as completed
      FROM daf_yomi_lesson dyl;
    END IF;
    
    -- Get one lesson from Hok Leisrael book (if enabled)
    IF subscription_record.classic_books->>'hokLeisrael' = 'true' THEN
      RETURN QUERY
      WITH hok_leisrael_books AS (
        SELECT b.id as book_id, b.name as book_name
        FROM books b
        WHERE b.id = '49bab7c1-4100-4994-bf80-72ce37f12cf1'
        
        UNION
        
        SELECT child.id as book_id, child.name as book_name
        FROM books child
        WHERE child.parent_book_id = '49bab7c1-4100-4994-bf80-72ce37f12cf1'
        
        UNION
        
        SELECT grandchild.id as book_id, grandchild.name as book_name
        FROM books child
        JOIN books grandchild ON grandchild.parent_book_id = child.id
        WHERE child.parent_book_id = '49bab7c1-4100-4994-bf80-72ce37f12cf1'
      ),
      hok_leisrael_lesson AS (
        SELECT l.id, l.name, hlb.book_name, hlb.book_id
        FROM lessons l
        JOIN hok_leisrael_books hlb ON l.book_id = hlb.book_id
        WHERE DATE(l.created_at) = target_date
        ORDER BY l.created_at DESC
        LIMIT 1
      )
      SELECT 
        hll.id,
        hll.name,
        hll.book_id,
        hll.book_name,
        EXISTS(
          SELECT 1 FROM seder_yomi_progress syp 
          WHERE syp.subscription_id = subscription_record.id 
          AND syp.lesson_id = hll.id 
          AND syp.completed_at IS NOT NULL
        ) as completed
      FROM hok_leisrael_lesson hll;
    END IF;
    
    -- Get one lesson from Michna Broura book (if enabled)
    IF subscription_record.classic_books->>'michnaBeroura' = 'true' THEN
      RETURN QUERY
      WITH michna_broura_books AS (
        SELECT b.id as book_id, b.name as book_name
        FROM books b
        WHERE b.id = 'db1a3585-afa9-4ca0-8ef1-47abf31c74af'
        
        UNION
        
        SELECT child.id as book_id, child.name as book_name
        FROM books child
        WHERE child.parent_book_id = 'db1a3585-afa9-4ca0-8ef1-47abf31c74af'
        
        UNION
        
        SELECT grandchild.id as book_id, grandchild.name as book_name
        FROM books child
        JOIN books grandchild ON grandchild.parent_book_id = child.id
        WHERE child.parent_book_id = 'db1a3585-afa9-4ca0-8ef1-47abf31c74af'
      ),
      michna_broura_lesson AS (
        SELECT l.id, l.name, mbb.book_name, mbb.book_id
        FROM lessons l
        JOIN michna_broura_books mbb ON l.book_id = mbb.book_id
        WHERE DATE(l.created_at) = target_date
        ORDER BY l.created_at DESC
        LIMIT 1
      )
      SELECT 
        mbl.id,
        mbl.name,
        mbl.book_id,
        mbl.book_name,
        EXISTS(
          SELECT 1 FROM seder_yomi_progress syp 
          WHERE syp.subscription_id = subscription_record.id 
          AND syp.lesson_id = mbl.id 
          AND syp.completed_at IS NOT NULL
        ) as completed
      FROM michna_broura_lesson mbl;
    END IF;
  END IF;
  
  RETURN;
END;
$$;

-- Grant execute permission with proper parameter signature
-- The function with default parameter is the same function, so we only need one GRANT
GRANT EXECUTE ON FUNCTION get_lessons_by_date(uuid, date) TO authenticated;