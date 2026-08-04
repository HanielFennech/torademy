/*
  # Fix get_user_recommendations function

  1. Changes
    - Remove reference to non-existent listen_count column
    - Use lesson_stats.listens instead for popularity scoring
    - Improve scoring algorithm
*/

-- Drop and recreate the function with correct column references
CREATE OR REPLACE FUNCTION get_user_recommendations(
  p_user_id uuid,
  p_limit int DEFAULT 10
)
RETURNS TABLE (
  lesson_id uuid,
  lesson_name text,
  book_name text,
  relevance_score int,
  reason text
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  WITH user_lessons AS (
    -- Get lessons the user has interacted with
    SELECT DISTINCT ual.lesson_id, l.book_id, l.tags
    FROM user_activity_log ual
    JOIN lessons l ON l.id = ual.lesson_id
    WHERE ual.user_id = p_user_id
      AND ual.activity_type IN ('lesson_view', 'lesson_listen', 'lesson_complete')
      AND ual.created_at > now() - interval '30 days'
  ),
  user_books AS (
    -- Get books the user has studied
    SELECT DISTINCT book_id
    FROM user_lessons
  ),
  user_tags AS (
    -- Get tags from lessons the user has studied
    SELECT DISTINCT unnest(tags) as tag
    FROM user_lessons
    WHERE tags IS NOT NULL
  ),
  recommended_lessons AS (
    SELECT 
      l.id as lesson_id,
      l.name as lesson_name,
      b.name as book_name,
      CASE
        -- Same book as previously studied: high score
        WHEN EXISTS (SELECT 1 FROM user_books ub WHERE ub.book_id = l.book_id) THEN 100
        -- Has tags in common: medium score
        WHEN EXISTS (
          SELECT 1 FROM user_tags ut 
          WHERE ut.tag = ANY(l.tags)
        ) THEN 50
        -- Popular lessons based on stats: low score
        ELSE COALESCE((
          SELECT LEAST((ls.listens / 10)::int, 20)
          FROM lesson_stats ls
          WHERE ls.lesson_id = l.id
        ), 0)
      END as score,
      CASE
        WHEN EXISTS (SELECT 1 FROM user_books ub WHERE ub.book_id = l.book_id) 
          THEN 'Du même livre que vos cours précédents'
        WHEN EXISTS (SELECT 1 FROM user_tags ut WHERE ut.tag = ANY(l.tags))
          THEN 'Thèmes similaires à vos intérêts'
        ELSE 'Populaire sur la plateforme'
      END as reason
    FROM lessons l
    LEFT JOIN books b ON b.id = l.book_id
    WHERE 
      (l.is_hidden IS NULL OR l.is_hidden = false)
      -- Exclude lessons user has already completed
      AND NOT EXISTS (
        SELECT 1 FROM user_activity_log ual2
        WHERE ual2.user_id = p_user_id
          AND ual2.lesson_id = l.id
          AND ual2.activity_type = 'lesson_complete'
      )
    ORDER BY score DESC, l.created_at DESC
    LIMIT p_limit
  )
  SELECT 
    rl.lesson_id,
    rl.lesson_name,
    rl.book_name,
    rl.score as relevance_score,
    rl.reason
  FROM recommended_lessons rl;
END;
$$;
