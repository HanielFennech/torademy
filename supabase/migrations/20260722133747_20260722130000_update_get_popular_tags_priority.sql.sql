/*
  # Update get_popular_tags to support priority tags

  Adds an optional `p_priority_tags text[]` parameter. If any of those tags
  exist in lesson_tags, they are returned FIRST in the result set (in the
  order given), before the remaining popular tags sorted by lesson_count.

  This lets the frontend pass the current week's parasha tag(s) and get them
  back at the top of the list in a single RPC call — no extra query needed.

  1. Modified Function
    - `get_popular_tags(p_limit int default 15, p_priority_tags text[] default '{}')`
    - Returns priority tags first (with lesson_count), then popular tags.
    - Deduplicates: priority tags are excluded from the popular section.
*/

DROP FUNCTION IF EXISTS get_popular_tags;
CREATE OR REPLACE FUNCTION get_popular_tags(
  p_limit int DEFAULT 15,
  p_priority_tags text[] DEFAULT '{}'
)
RETURNS TABLE (
  tag_name text,
  lesson_count bigint,
  is_priority boolean
)
LANGUAGE sql
STABLE
AS $$
  WITH tag_counts AS (
    SELECT
      lt.tag_name,
      COUNT(DISTINCT lt.lesson_id) AS lesson_count
    FROM lesson_tags lt
    JOIN lessons l ON l.id = lt.lesson_id
    WHERE lt.tag_name IS NOT NULL
      AND lt.tag_name != ''
    GROUP BY lt.tag_name
  ),
  priority AS (
    SELECT
      t.tag_name,
      t.lesson_count,
      true AS is_priority
    FROM tag_counts t
    WHERE t.tag_name = ANY(p_priority_tags)
  ),
  popular AS (
    SELECT
      t.tag_name,
      t.lesson_count,
      false AS is_priority
    FROM tag_counts t
    WHERE t.tag_name <> ALL(p_priority_tags)
    ORDER BY t.lesson_count DESC, t.tag_name ASC
    LIMIT GREATEST(p_limit, 1)
  )
  SELECT * FROM priority
  UNION ALL
  SELECT * FROM popular
  LIMIT GREATEST(p_limit, 1) + array_length(p_priority_tags, 1);
$$;
