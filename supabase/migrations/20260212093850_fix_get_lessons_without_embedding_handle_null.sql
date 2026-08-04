/*
  # Fix get_lessons_without_embedding function to handle NULL is_hidden values

  1. Changes
    - Update get_lessons_without_embedding function to treat NULL is_hidden as false
    - This ensures lessons with is_hidden = NULL are included in embedding generation
    
  2. Reason
    - Existing lessons created before is_hidden column was added may have NULL values
    - NULL should be treated as false (not hidden)
*/

CREATE OR REPLACE FUNCTION get_lessons_without_embedding(batch_size int DEFAULT 50)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  summary text,
  text text,
  tags text[]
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
    l.tags
  FROM lessons l
  WHERE 
    l.embedding IS NULL
    AND (l.is_hidden IS NULL OR l.is_hidden = false)
  ORDER BY l.created_at DESC
  LIMIT batch_size;
END;
$$;
