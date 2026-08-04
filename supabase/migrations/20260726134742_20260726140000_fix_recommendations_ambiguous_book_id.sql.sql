/*
# Fix ambiguous book_id in get_user_recommendations

1. Changes
   - Drops and recreates `get_user_recommendations(uuid, integer)`.
   - Qualifies the `book_id` reference inside the `user_books` CTE as `ul.book_id`
     so Postgres does not see it as ambiguous with the function's own output column.
   - No schema, table, or policy changes.
2. Security
   - No RLS changes.
*/

DROP FUNCTION IF EXISTS public.get_user_recommendations(uuid, integer);

CREATE OR REPLACE FUNCTION public.get_user_recommendations(p_user_id uuid, p_limit integer DEFAULT 10)
RETURNS TABLE(lesson_id uuid, lesson_name text, book_id uuid, book_name text, book_slug text, relevance_score integer, reason text)
LANGUAGE plpgsql
AS $function$
BEGIN
  RETURN QUERY
  WITH user_lessons AS (
    SELECT DISTINCT ual.lesson_id, l.book_id, l.tags
    FROM user_activity_log ual
    JOIN lessons l ON l.id = ual.lesson_id
    WHERE ual.user_id = p_user_id
      AND ual.activity_type IN ('lesson_view', 'lesson_listen', 'lesson_complete')
      AND ual.created_at > now() - interval '30 days'
  ),
  user_books AS (
    SELECT DISTINCT ul.book_id
    FROM user_lessons ul
  ),
  user_tags AS (
    SELECT DISTINCT unnest(ul.tags) as tag
    FROM user_lessons ul
    WHERE ul.tags IS NOT NULL
  ),
  recommended_lessons AS (
    SELECT
      l.id as lesson_id,
      l.name as lesson_name,
      b.id as book_id,
      b.name as book_name,
      b.slug as book_slug,
      CASE
        WHEN EXISTS (SELECT 1 FROM user_books ub WHERE ub.book_id = l.book_id) THEN 100
        WHEN EXISTS (SELECT 1 FROM user_tags ut WHERE ut.tag = ANY(l.tags)) THEN 50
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
    rl.book_id,
    rl.book_name,
    rl.book_slug,
    rl.score as relevance_score,
    rl.reason
  FROM recommended_lessons rl;
END;
$function$;
