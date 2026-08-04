/*
  # Create site statistics function

  1. New Functions
    - `get_site_statistics` - Returns global site statistics
      - Total books in library
      - Total lessons available
      - Total lesson completions
      - Total study groups created
      - Total registered users

  2. Security
    - Function is accessible to all users (authenticated or not)
    - Returns public aggregate data only
*/

CREATE OR REPLACE FUNCTION get_site_statistics()
RETURNS TABLE (
  total_books bigint,
  total_lessons bigint,
  total_completions bigint,
  total_study_groups bigint,
  total_users bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM books)::bigint as total_books,
    (SELECT COUNT(*) FROM lessons)::bigint as total_lessons,
    (SELECT COUNT(*) FROM lesson_progress WHERE completed_at IS NOT NULL)::bigint as total_completions,
    (SELECT COUNT(*) FROM study_groups)::bigint as total_study_groups,
    (SELECT COUNT(DISTINCT id) FROM auth.users)::bigint as total_users;
END;
$$;