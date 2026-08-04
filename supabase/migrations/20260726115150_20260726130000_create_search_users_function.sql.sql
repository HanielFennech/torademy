/*
# Create user search function

1. New Functions
- `search_users(query)` — searches registered Torademy users by name or email.
  Returns id, name (from raw_user_meta_data), and email. Case-insensitive, limited to 10 results.
2. Security
- SECURITY DEFINER so it can read from the auth schema view (user_profiles) which is not RLS-protected.
- No sensitive data exposed beyond name + email (already visible to any authenticated user in study group contexts).
*/

CREATE OR REPLACE FUNCTION public.search_users(search_query text)
RETURNS TABLE (
  id uuid,
  name text,
  email text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.id,
    COALESCE(p.raw_user_meta_data->>'name', split_part(p.email, '@', 1)) AS name,
    p.email
  FROM public.user_profiles p
  WHERE
    search_query IS NOT NULL
    AND length(trim(search_query)) >= 1
    AND (
      p.email ILIKE '%' || trim(search_query) || '%'
      OR COALESCE(p.raw_user_meta_data->>'name', '') ILIKE '%' || trim(search_query) || '%'
    )
  ORDER BY
    CASE
      WHEN COALESCE(p.raw_user_meta_data->>'name', '') ILIKE trim(search_query) || '%' THEN 0
      WHEN p.email ILIKE trim(search_query) || '%' THEN 1
      ELSE 2
    END,
    p.email
  LIMIT 10;
$$;

GRANT EXECUTE ON FUNCTION public.search_users(text) TO authenticated, anon;
