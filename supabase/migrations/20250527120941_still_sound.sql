-- Drop existing function first
DROP FUNCTION IF EXISTS public.get_todays_lessons(uuid);

-- Create new function with proper custom subscription handling
CREATE OR REPLACE FUNCTION public.get_todays_lessons(user_uuid uuid)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  audio_url text,
  pdf_urls text[],
  text text,
  summary text,
  image_url text,
  author text,
  author_id uuid,
  "order" integer,
  created_at timestamptz,
  is_hidden boolean,
  completed_at timestamptz
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  WITH user_subscription AS (
    SELECT 
      s.id as subscription_id,
      s.type,
      s.book_ids,
      s.study_days
    FROM seder_yomi_subscriptions s
    WHERE s.user_id = user_uuid
  ),
  book_lessons AS (
    SELECT 
      l.*,
      -- Extract day name from lesson name for sorting
      CASE 
        WHEN lower(l.name) LIKE '%dimanche%' THEN 0
        WHEN lower(l.name) LIKE '%lundi%' THEN 1
        WHEN lower(l.name) LIKE '%mardi%' THEN 2
        WHEN lower(l.name) LIKE '%mercredi%' THEN 3
        WHEN lower(l.name) LIKE '%jeudi%' THEN 4
        WHEN lower(l.name) LIKE '%vendredi%' THEN 5
        WHEN lower(l.name) LIKE '%samedi%' THEN 6
        ELSE -1
      END as day_index,
      -- Extract numeric part for natural sorting
      COALESCE(
        (regexp_match(l.name, '\d+'))[1]::integer,
        0
      ) as numeric_order,
      ROW_NUMBER() OVER (
        PARTITION BY l.book_id 
        ORDER BY 
          -- First by day index if present
          CASE 
            WHEN lower(l.name) LIKE '%dimanche%' THEN 0
            WHEN lower(l.name) LIKE '%lundi%' THEN 1
            WHEN lower(l.name) LIKE '%mardi%' THEN 2
            WHEN lower(l.name) LIKE '%mercredi%' THEN 3
            WHEN lower(l.name) LIKE '%jeudi%' THEN 4
            WHEN lower(l.name) LIKE '%vendredi%' THEN 5
            WHEN lower(l.name) LIKE '%samedi%' THEN 6
            ELSE -1
          END,
          -- Then by numeric order
          COALESCE(
            (regexp_match(l.name, '\d+'))[1]::integer,
            0
          ),
          -- Finally by name
          l.name
      ) as lesson_rank
    FROM lessons l
  ),
  today_progress AS (
    SELECT 
      p.lesson_id,
      p.completed_at
    FROM seder_yomi_progress p
    JOIN user_subscription us ON p.subscription_id = us.subscription_id
  )
  SELECT 
    l.id,
    l.name,
    l.description,
    l.audio_url,
    l.pdf_urls,
    l.text,
    l.summary,
    l.image_url,
    l.author,
    l.author_id,
    l."order",
    l.created_at,
    l.is_hidden,
    tp.completed_at
  FROM book_lessons l
  JOIN user_subscription us ON 
    CASE 
      -- For classic type, use normal date-based logic
      WHEN us.type = 'classic' THEN (
        l.book_id IN (
          '49bab7c1-4100-4994-bf80-72ce37f12cf1', -- Hok Leisrael
          'db1a3585-afa9-4ca0-8ef1-47abf31c74af', -- Michna Broura
          'd290f1ee-6c54-4b01-90e6-d701748f0851'  -- Daf Yomi
        ) AND
        EXTRACT(DOW FROM l.created_at) = ANY(us.study_days) AND
        DATE(l.created_at) = CURRENT_DATE
      )
      -- For custom type, show first lesson of each selected book
      WHEN us.type = 'custom' THEN (
        l.book_id = ANY(us.book_ids) AND
        l.lesson_rank = 1 AND -- Get first lesson only
        EXTRACT(DOW FROM CURRENT_TIMESTAMP AT TIME ZONE 'UTC')::integer = ANY(us.study_days)
      )
    END
  LEFT JOIN today_progress tp ON l.id = tp.lesson_id
  WHERE (l.is_hidden IS NULL OR NOT l.is_hidden)
  ORDER BY 
    CASE WHEN us.type = 'custom' THEN l.lesson_rank ELSE l.created_at END DESC;
END;
$$;