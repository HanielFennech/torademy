-- Drop the existing function if it exists
DROP FUNCTION IF EXISTS get_todays_lessons(uuid);

-- Recreate the function to avoid duplicates in Daf Yomi lessons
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
DECLARE
  subscription_record RECORD;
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
  
  -- For custom subscriptions
  IF subscription_record.type = 'custom' THEN
    RETURN QUERY
    WITH RECURSIVE book_hierarchy AS (
      -- Start with selected books
      SELECT b.id, b.name, b.parent_book_id
      FROM books b
      WHERE b.id = ANY(subscription_record.book_ids)
      
      UNION ALL
      
      -- Get all children recursively
      SELECT b.id, b.name, b.parent_book_id
      FROM books b
      INNER JOIN book_hierarchy bh ON b.parent_book_id = bh.id
    )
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
        WHEN syp.lesson_id IS NOT NULL AND syp.completed_at IS NOT NULL THEN true 
        ELSE false 
      END as is_completed
    FROM lessons l
    JOIN book_hierarchy b ON l.book_id = b.id
    LEFT JOIN chapters c ON l.chapter_id = c.id
    LEFT JOIN seder_yomi_progress syp ON syp.subscription_id = subscription_record.id AND syp.lesson_id = l.id
    WHERE 
      l.is_hidden = false
      AND DATE(l.created_at) = CURRENT_DATE
    ORDER BY b.name, l.order;
    
  -- For classic subscriptions
  ELSE
    RETURN QUERY
    WITH RECURSIVE book_hierarchy AS (
      -- Start with Hok Leisrael if enabled
      SELECT b.id, b.name, b.parent_book_id, 'hok_leisrael' as source_type
      FROM books b
      WHERE b.id = '49bab7c1-4100-4994-bf80-72ce37f12cf1'::uuid
      AND subscription_record.classic_books->>'hokLeisrael' = 'true'
      
      UNION ALL
      
      -- Add Michna Beroura if enabled
      SELECT b.id, b.name, b.parent_book_id, 'michna_beroura' as source_type
      FROM books b
      WHERE b.id = 'db1a3585-afa9-4ca0-8ef1-47abf31c74af'::uuid
      AND subscription_record.classic_books->>'michnaBeroura' = 'true'
      
      UNION ALL
      
      -- Add Daf Yomi books if enabled (only direct theme books, not children yet)
      SELECT b.id, b.name, b.parent_book_id, 'daf_yomi' as source_type
      FROM books b
      INNER JOIN book_themes bt ON b.id = bt.book_id
      WHERE bt.theme_id = 'd290f1ee-6c54-4b01-90e6-d701748f0851'::uuid
      AND subscription_record.classic_books->>'dafYomi' = 'true'
      AND b.parent_book_id IS NULL -- Only include top-level books to avoid duplicates
      
      UNION ALL
      
      -- Get all children recursively
      SELECT b.id, b.name, b.parent_book_id, bh.source_type
      FROM books b
      INNER JOIN book_hierarchy bh ON b.parent_book_id = bh.id
    )
    SELECT DISTINCT ON (l.id) -- Use DISTINCT ON to eliminate duplicates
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
        WHEN syp.lesson_id IS NOT NULL AND syp.completed_at IS NOT NULL THEN true 
        ELSE false 
      END as is_completed
    FROM lessons l
    JOIN book_hierarchy b ON l.book_id = b.id
    LEFT JOIN chapters c ON l.chapter_id = c.id
    LEFT JOIN seder_yomi_progress syp ON syp.subscription_id = subscription_record.id AND syp.lesson_id = l.id
    WHERE 
      l.is_hidden = false
      AND DATE(l.created_at) = CURRENT_DATE
    ORDER BY l.id, b.name, l.order; -- Order by l.id first to make DISTINCT ON work properly
  END IF;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_todays_lessons(uuid) TO authenticated;