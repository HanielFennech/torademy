/*
  # Update get_todays_lessons function for custom Seder Yomi
  
  1. Changes
    - Modify function to return first lesson of each book for custom type
    - Use lessonSortingUtils sorting logic via array_position
    - Keep existing behavior for classic type
    
  2. Notes
    - Returns first lesson when subscription is new
    - Maintains existing progress tracking
*/

CREATE OR REPLACE FUNCTION get_todays_lessons(user_uuid uuid)
RETURNS TABLE (
    lesson_id uuid,
    lesson_name text,
    book_id uuid,
    book_name text,
    completed boolean
) AS $$
BEGIN
    RETURN QUERY
    WITH user_subscription AS (
        SELECT 
            s.id as subscription_id,
            s.type,
            s.book_ids,
            s.study_days,
            s.created_at as subscription_created_at
        FROM seder_yomi_subscriptions s
        WHERE s.user_id = user_uuid
    ),
    book_lessons AS (
        SELECT 
            l.id,
            l.name,
            l.book_id,
            l.created_at,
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
    today_lessons AS (
        SELECT 
            l.id as lesson_id,
            l.name as lesson_name,
            l.book_id,
            b.name as book_name,
            COALESCE(p.completed_at IS NOT NULL, false) as completed
        FROM book_lessons l
        JOIN books b ON l.book_id = b.id
        LEFT JOIN user_subscription s ON true
        LEFT JOIN seder_yomi_progress p ON 
            p.lesson_id = l.id AND 
            p.subscription_id = s.subscription_id
        WHERE 
            -- For classic type, use normal date-based logic
            (
                s.type = 'classic' AND
                (
                    b.id = '49bab7c1-4100-4994-bf80-72ce37f12cf1' OR -- Hok Leisrael
                    b.id = 'db1a3585-afa9-4ca0-8ef1-47abf31c74af' OR -- Michna Broura
                    b.id = 'd290f1ee-6c54-4b01-90e6-d701748f0851'    -- Daf Yomi
                ) AND
                EXTRACT(DOW FROM l.created_at) = ANY(s.study_days) AND
                DATE(l.created_at) = CURRENT_DATE
            )
            OR
            -- For custom type, show first lesson of each selected book
            (
                s.type = 'custom' AND
                b.id = ANY(s.book_ids) AND
                l.lesson_rank = 1 AND -- Get first lesson only
                EXTRACT(DOW FROM CURRENT_DATE) = ANY(s.study_days)
            )
        ORDER BY 
            CASE WHEN s.type = 'custom' THEN l.lesson_rank ELSE l.created_at END DESC
    )
    SELECT * FROM today_lessons;
END;
$$ LANGUAGE plpgsql;