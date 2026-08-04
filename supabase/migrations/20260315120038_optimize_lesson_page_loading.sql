/*
  # Optimisation du chargement de la page Lesson
  
  1. Fonction RPC unique
    - Récupère toutes les données de la leçon en 1 requête
    - Inclut book info, chapter info, related lessons
    - Optimisé avec LEFT JOIN
  
  2. Performance
    - Réduit 4-5 requêtes à 1 seule
    - Évite les waterfall requests
    - Compatible avec React Query caching
*/

CREATE OR REPLACE FUNCTION get_lesson_page_data(p_lesson_id uuid)
RETURNS TABLE (
  -- Lesson data
  id uuid,
  name text,
  description text,
  summary text,
  text text,
  audio_url text,
  pdf_urls text[],
  tags text[],
  author text,
  slug text,
  created_at timestamptz,
  listen_count int,
  name_he text,
  description_he text,
  summary_he text,
  -- Book data
  book_id uuid,
  book_name text,
  book_description text,
  book_slug text,
  -- Chapter data
  chapter_id uuid,
  chapter_name text,
  chapter_order_index int,
  -- Theme data
  theme_id uuid,
  theme_name text,
  theme_slug text,
  -- Related lessons (same book, limited)
  related_lessons jsonb
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    l.id,
    l.name,
    l.description,
    l.summary,
    l.text,
    l.audio_url,
    l.pdf_urls,
    l.tags,
    l.author,
    l.slug,
    l.created_at,
    l.listen_count,
    l.name_he,
    l.description_he,
    l.summary_he,
    -- Book
    b.id as book_id,
    b.name as book_name,
    b.description as book_description,
    b.slug as book_slug,
    -- Chapter
    c.id as chapter_id,
    c.name as chapter_name,
    c.order_index as chapter_order_index,
    -- Theme
    bt.id as theme_id,
    bt.name as theme_name,
    bt.slug as theme_slug,
    -- Related lessons (max 10, same book)
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', rl.id,
          'name', rl.name,
          'slug', rl.slug,
          'audio_url', rl.audio_url,
          'listen_count', rl.listen_count
        )
      )
      FROM (
        SELECT rl.id, rl.name, rl.slug, rl.audio_url, rl.listen_count
        FROM lessons rl
        WHERE rl.book_id = l.book_id
          AND rl.id != l.id
          AND rl.is_hidden = false
        ORDER BY rl.order_index ASC, rl.created_at DESC
        LIMIT 10
      ) rl
    ) as related_lessons
  FROM lessons l
  LEFT JOIN books b ON l.book_id = b.id
  LEFT JOIN chapters c ON l.chapter_id = c.id
  LEFT JOIN book_themes bt ON b.theme_id = bt.id
  WHERE l.id = p_lesson_id
    AND l.is_hidden = false;
END;
$$;
