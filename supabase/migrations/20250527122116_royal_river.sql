/*
  # Add Seder Yomi tables and function
  
  1. Changes
    - Create tables for Seder Yomi subscriptions and progress
    - Drop and recreate function to fix return type
    - Add proper RLS policies
    
  2. Security
    - Enable RLS
    - Users can only manage their own data
*/

-- Drop existing policies if they exist
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Users can manage their own subscriptions" ON public.seder_yomi_subscriptions;
  DROP POLICY IF EXISTS "Users can manage their own progress" ON public.seder_yomi_progress;
END $$;

-- Create seder_yomi_subscriptions table
CREATE TABLE IF NOT EXISTS public.seder_yomi_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    type text NOT NULL CHECK (type IN ('classic', 'custom')), -- 'classic' or 'custom'
    book_ids uuid[] DEFAULT ARRAY[]::uuid[], -- Only used for custom type
    study_days integer[] DEFAULT ARRAY[0,1,2,3,4,5,6]::integer[], -- 0=Sunday, 6=Saturday
    created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id)
);

-- Create seder_yomi_progress table
CREATE TABLE IF NOT EXISTS public.seder_yomi_progress (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id uuid REFERENCES public.seder_yomi_subscriptions(id) ON DELETE CASCADE,
    lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE,
    completed_at timestamptz DEFAULT NULL,
    created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(subscription_id, lesson_id)
);

-- Enable RLS
ALTER TABLE public.seder_yomi_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seder_yomi_progress ENABLE ROW LEVEL SECURITY;

-- Create policies for seder_yomi_subscriptions
CREATE POLICY "Users can manage their own subscriptions"
    ON public.seder_yomi_subscriptions
    FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Create policies for seder_yomi_progress
CREATE POLICY "Users can manage their own progress"
    ON public.seder_yomi_progress
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.seder_yomi_subscriptions s
            WHERE s.id = subscription_id
            AND s.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.seder_yomi_subscriptions s
            WHERE s.id = subscription_id
            AND s.user_id = auth.uid()
        )
    );

-- Drop existing function before recreating
DROP FUNCTION IF EXISTS get_todays_lessons(uuid);

-- Create function to get today's lessons for a user
CREATE FUNCTION get_todays_lessons(user_uuid uuid)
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
            s.study_days
        FROM seder_yomi_subscriptions s
        WHERE s.user_id = user_uuid
    ),
    today_lessons AS (
        SELECT 
            l.id as lesson_id,
            l.name as lesson_name,
            l.book_id,
            b.name as book_name,
            CASE 
                WHEN p.completed_at IS NOT NULL THEN true
                ELSE false
            END as completed
        FROM lessons l
        JOIN books b ON l.book_id = b.id
        LEFT JOIN user_subscription s ON true
        LEFT JOIN seder_yomi_progress p ON p.lesson_id = l.id AND p.subscription_id = s.subscription_id
        WHERE 
            -- For classic type, check specific books
            (s.type = 'classic' AND (
                b.id = '49bab7c1-4100-4994-bf80-72ce37f12cf1' OR -- Hok Leisrael
                b.id = 'db1a3585-afa9-4ca0-8ef1-47abf31c74af' -- Michna Broura
            ))
            OR 
            -- For custom type, check user's selected books
            (s.type = 'custom' AND b.id = ANY(s.book_ids))
            -- Check if today is a study day (0 = Sunday, 6 = Saturday)
            AND EXTRACT(DOW FROM CURRENT_TIMESTAMP)::integer = ANY(s.study_days)
            -- Only get lessons created today
            AND DATE(l.created_at) = CURRENT_DATE
        ORDER BY l.created_at DESC
    )
    SELECT * FROM today_lessons;
END;
$$ LANGUAGE plpgsql;