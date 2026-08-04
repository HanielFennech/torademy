/*
  # Add get_all_tags function
  
  Creates a new RPC function to retrieve all lesson tags without the 50-tag limit.
  
  1. New Function
    - `get_all_tags()` - Returns all unique tags sorted alphabetically
    - Used for comprehensive tag search and filtering on the homepage
  
  2. Changes
    - Keeps existing `get_recent_tags()` for backward compatibility
    - New function returns all tags for better search experience
*/

-- Function to get all tags (no limit)
CREATE OR REPLACE FUNCTION get_all_tags()
RETURNS TABLE (tag_name text) 
LANGUAGE sql
STABLE
AS $$
  SELECT DISTINCT lesson_tags.tag_name
  FROM lesson_tags
  JOIN lessons ON lessons.id = lesson_tags.lesson_id
  WHERE lesson_tags.tag_name IS NOT NULL 
    AND lesson_tags.tag_name != ''
  ORDER BY lesson_tags.tag_name ASC;
$$;
