-- Create seder_yomi_subscriptions table
CREATE TABLE IF NOT EXISTS public.seder_yomi_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('classic', 'custom')),
  book_ids uuid[] DEFAULT ARRAY[]::uuid[],
  study_days integer[] DEFAULT ARRAY[0, 1, 2, 3, 4, 5, 6],
  classic_books jsonb DEFAULT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id)
);

-- Create seder_yomi_progress table
CREATE TABLE IF NOT EXISTS public.seder_yomi_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id uuid REFERENCES public.seder_yomi_subscriptions(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE,
  completed_at timestamp with time zone DEFAULT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(subscription_id, lesson_id)
);

-- Enable RLS
ALTER TABLE public.seder_yomi_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seder_yomi_progress ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can manage their own subscriptions" ON public.seder_yomi_subscriptions;
DROP POLICY IF EXISTS "Users can manage their own progress" ON public.seder_yomi_progress;

-- RLS Policies for seder_yomi_subscriptions
CREATE POLICY "Users can manage their own subscriptions"
  ON public.seder_yomi_subscriptions
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for seder_yomi_progress
CREATE POLICY "Users can manage their own progress"
  ON public.seder_yomi_progress
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.seder_yomi_subscriptions s
      WHERE s.id = seder_yomi_progress.subscription_id 
      AND s.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.seder_yomi_subscriptions s
      WHERE s.id = seder_yomi_progress.subscription_id 
      AND s.user_id = auth.uid()
    )
  );

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS get_todays_lessons(uuid);

-- Function to get today's lessons for a user
CREATE OR REPLACE FUNCTION get_todays_lessons(user_uuid uuid)
RETURNS TABLE (
  lesson_id uuid,
  lesson_name text,
  book_name text,
  completed boolean
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  subscription_record RECORD;
  book_record RECORD;
  lesson_record RECORD;
  current_day integer;
BEGIN
  -- Get current day of week (0 = Sunday, 6 = Saturday)
  current_day := EXTRACT(DOW FROM CURRENT_DATE);
  
  -- Get user's subscription
  SELECT * INTO subscription_record
  FROM public.seder_yomi_subscriptions 
  WHERE user_id = user_uuid;
  
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  -- Check if today is a study day
  IF NOT (current_day = ANY(subscription_record.study_days)) THEN
    RETURN;
  END IF;
  
  -- For classic mode
  IF subscription_record.type = 'classic' THEN
    -- Get lessons from Hok Leisrael book and all its children
    FOR lesson_record IN
      WITH RECURSIVE book_hierarchy AS (
        -- Start with Hok Leisrael
        SELECT id, name, parent_book_id
        FROM public.books 
        WHERE id = '49bab7c1-4100-4994-bf80-72ce37f12cf1'::uuid
        
        UNION ALL
        
        -- Get all children recursively
        SELECT b.id, b.name, b.parent_book_id
        FROM public.books b
        INNER JOIN book_hierarchy bh ON b.parent_book_id = bh.id
      )
      SELECT l.id, l.name, bh.name as book_name
      FROM public.lessons l
      INNER JOIN book_hierarchy bh ON l.book_id = bh.id
      WHERE DATE(l.created_at) = CURRENT_DATE
    LOOP
      lesson_id := lesson_record.id;
      lesson_name := lesson_record.name;
      book_name := lesson_record.book_name;
      completed := EXISTS(
        SELECT 1 FROM public.seder_yomi_progress 
        WHERE subscription_id = subscription_record.id 
        AND lesson_id = lesson_record.id 
        AND completed_at IS NOT NULL
      );
      RETURN NEXT;
    END LOOP;
    
    -- Get lessons from Michna Beroura book and all its children
    FOR lesson_record IN
      WITH RECURSIVE book_hierarchy AS (
        -- Start with Michna Beroura
        SELECT id, name, parent_book_id
        FROM public.books 
        WHERE id = 'db1a3585-afa9-4ca0-8ef1-47abf31c74af'::uuid
        
        UNION ALL
        
        -- Get all children recursively
        SELECT b.id, b.name, b.parent_book_id
        FROM public.books b
        INNER JOIN book_hierarchy bh ON b.parent_book_id = bh.id
      )
      SELECT l.id, l.name, bh.name as book_name
      FROM public.lessons l
      INNER JOIN book_hierarchy bh ON l.book_id = bh.id
      WHERE DATE(l.created_at) = CURRENT_DATE
    LOOP
      lesson_id := lesson_record.id;
      lesson_name := lesson_record.name;
      book_name := lesson_record.book_name;
      completed := EXISTS(
        SELECT 1 FROM public.seder_yomi_progress 
        WHERE subscription_id = subscription_record.id 
        AND lesson_id = lesson_record.id 
        AND completed_at IS NOT NULL
      );
      RETURN NEXT;
    END LOOP;
    
    -- Get lessons from Daf Yomi theme and all associated books
    FOR lesson_record IN
      WITH RECURSIVE book_hierarchy AS (
        -- Start with books associated with Daf Yomi theme
        SELECT b.id, b.name, b.parent_book_id
        FROM public.books b
        INNER JOIN public.book_themes bt ON b.id = bt.book_id
        WHERE bt.theme_id = 'd290f1ee-6c54-4b01-90e6-d701748f0851'::uuid
        
        UNION ALL
        
        -- Get all children recursively
        SELECT b.id, b.name, b.parent_book_id
        FROM public.books b
        INNER JOIN book_hierarchy bh ON b.parent_book_id = bh.id
      )
      SELECT l.id, l.name, bh.name as book_name
      FROM public.lessons l
      INNER JOIN book_hierarchy bh ON l.book_id = bh.id
      WHERE DATE(l.created_at) = CURRENT_DATE
    LOOP
      lesson_id := lesson_record.id;
      lesson_name := lesson_record.name;
      book_name := lesson_record.book_name;
      completed := EXISTS(
        SELECT 1 FROM public.seder_yomi_progress 
        WHERE subscription_id = subscription_record.id 
        AND lesson_id = lesson_record.id 
        AND completed_at IS NOT NULL
      );
      RETURN NEXT;
    END LOOP;
    
  -- For custom mode
  ELSE
    FOR lesson_record IN
      WITH RECURSIVE book_hierarchy AS (
        -- Start with selected books
        SELECT id, name, parent_book_id
        FROM public.books 
        WHERE id = ANY(subscription_record.book_ids)
        
        UNION ALL
        
        -- Get all children recursively
        SELECT b.id, b.name, b.parent_book_id
        FROM public.books b
        INNER JOIN book_hierarchy bh ON b.parent_book_id = bh.id
      )
      SELECT l.id, l.name, bh.name as book_name
      FROM public.lessons l
      INNER JOIN book_hierarchy bh ON l.book_id = bh.id
      WHERE DATE(l.created_at) = CURRENT_DATE
    LOOP
      lesson_id := lesson_record.id;
      lesson_name := lesson_record.name;
      book_name := lesson_record.book_name;
      completed := EXISTS(
        SELECT 1 FROM public.seder_yomi_progress 
        WHERE subscription_id = subscription_record.id 
        AND lesson_id = lesson_record.id 
        AND completed_at IS NOT NULL
      );
      RETURN NEXT;
    END LOOP;
  END IF;
END;
$$;