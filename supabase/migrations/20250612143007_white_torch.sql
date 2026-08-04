-- Drop the existing function if it exists
DROP FUNCTION IF EXISTS get_todays_lessons(uuid);

-- Recreate the function to only return lessons created today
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
      WHEN syp.lesson_id IS NOT NULL AND syp.completed_at IS NOT NULL THEN true 
      ELSE false 
    END as is_completed
  FROM lessons l
  JOIN books b ON l.book_id = b.id
  LEFT JOIN chapters c ON l.chapter_id = c.id
  LEFT JOIN seder_yomi_subscriptions sys ON sys.user_id = user_id_param
  LEFT JOIN seder_yomi_progress syp ON syp.subscription_id = sys.id AND syp.lesson_id = l.id
  WHERE 
    sys.id IS NOT NULL -- User must have a subscription
    AND l.is_hidden = false
    -- CRITICAL: Only show lessons created today
    AND DATE(l.created_at) = CURRENT_DATE
    -- Only show lessons for today based on study_days (0=Sunday, 1=Monday, etc.)
    AND EXTRACT(DOW FROM CURRENT_DATE) = ANY(sys.study_days)
    AND (
      -- For custom subscriptions, check if book is in the user's selected books
      (sys.type = 'custom' AND b.id = ANY(sys.book_ids))
      OR
      -- For classic subscriptions, check if book is in classic selection
      (sys.type = 'classic' AND (
        -- Check if book is Hok Leisrael
        (b.id = '49bab7c1-4100-4994-bf80-72ce37f12cf1'::uuid AND 
         sys.classic_books->>'hokLeisrael' = 'true')
        OR
        -- Check if book is Michna Beroura
        (b.id = 'db1a3585-afa9-4ca0-8ef1-47abf31c74af'::uuid AND 
         sys.classic_books->>'michnaBeroura' = 'true')
        OR
        -- Check if book belongs to Daf Yomi theme
        (EXISTS (
          SELECT 1 FROM book_themes bt 
          WHERE bt.book_id = b.id 
          AND bt.theme_id = 'd290f1ee-6c54-4b01-90e6-d701748f0851'::uuid
          AND sys.classic_books->>'dafYomi' = 'true'
        ))
      ))
    )
  ORDER BY b.name, l.order;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_todays_lessons(uuid) TO authenticated;