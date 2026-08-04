/*
# Create get_popular_tags function

Returns tags sorted by lesson count (most popular first), then by most recent lesson.
This replaces the separate tag search input on the homepage with a compact
"popular tags" pill bar that is purely navigational.

1. New Function
  - `get_popular_tags(p_limit int default 15)` — returns tag_name + lesson_count
    sorted by lesson_count DESC, then by last_lesson_date DESC.
  - Only counts lessons that exist (JOIN on lessons).
  - Lightweight: single query, limited results, STABLE.

2. No table changes, no security changes.
*/

CREATE OR REPLACE FUNCTION get_popular_tags(p_limit int DEFAULT 15)
RETURNS TABLE (
  tag_name text,
  lesson_count bigint
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    lt.tag_name,
    COUNT(DISTINCT lt.lesson_id) AS lesson_count
  FROM lesson_tags lt
  JOIN lessons l ON l.id = lt.lesson_id
  WHERE lt.tag_name IS NOT NULL
    AND lt.tag_name != ''
  GROUP BY lt.tag_name
  ORDER BY
    lesson_count DESC,
    MAX(l.created_at) DESC
  LIMIT p_limit;
$$;
