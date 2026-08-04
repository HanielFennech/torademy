/*
  # Create search settings and user activity tracking

  1. New Tables
    - `search_settings`
      - `id` (uuid, primary key)
      - `use_vector_search` (boolean, default true) - Enable/disable vector search
      - `use_fallback_search` (boolean, default true) - Fallback to classic search if vector fails
      - `vector_similarity_threshold` (float, default 0.3) - Minimum similarity for vector search
      - `updated_at` (timestamp)
      - `updated_by` (uuid, references auth.users)
    
    - `user_activity_log`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `activity_type` (text) - 'search', 'lesson_view', 'lesson_listen', 'lesson_complete'
      - `lesson_id` (uuid, references lessons) - For lesson-related activities
      - `search_query` (text) - For search activities
      - `metadata` (jsonb) - Additional data
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Only admins can modify search_settings
    - Users can only read their own activity_log
    - System can write to activity_log

  3. Functions
    - `get_user_recommendations` - Get lesson recommendations based on user activity
*/

-- Create search_settings table
CREATE TABLE IF NOT EXISTS search_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  use_vector_search boolean DEFAULT true,
  use_fallback_search boolean DEFAULT true,
  vector_similarity_threshold float DEFAULT 0.3,
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

-- Insert default settings
INSERT INTO search_settings (id, use_vector_search, use_fallback_search, vector_similarity_threshold)
VALUES (gen_random_uuid(), true, true, 0.3)
ON CONFLICT DO NOTHING;

-- Create user_activity_log table
CREATE TABLE IF NOT EXISTS user_activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type text NOT NULL CHECK (activity_type IN ('search', 'lesson_view', 'lesson_listen', 'lesson_complete', 'book_view')),
  lesson_id uuid REFERENCES lessons(id) ON DELETE CASCADE,
  book_id uuid REFERENCES books(id) ON DELETE CASCADE,
  search_query text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_activity_user_id ON user_activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_lesson_id ON user_activity_log(lesson_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_type ON user_activity_log(activity_type);
CREATE INDEX IF NOT EXISTS idx_user_activity_created_at ON user_activity_log(created_at DESC);

-- Enable RLS
ALTER TABLE search_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for search_settings

-- Everyone can read search settings
CREATE POLICY "Anyone can read search settings"
  ON search_settings FOR SELECT
  TO public
  USING (true);

-- Only admins can update search settings
CREATE POLICY "Admins can update search settings"
  ON search_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- RLS Policies for user_activity_log

-- Users can insert their own activity
CREATE POLICY "Users can insert own activity"
  ON user_activity_log FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can read their own activity
CREATE POLICY "Users can read own activity"
  ON user_activity_log FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins can read all activity
CREATE POLICY "Admins can read all activity"
  ON user_activity_log FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Function to get user recommendations based on activity
CREATE OR REPLACE FUNCTION get_user_recommendations(
  p_user_id uuid,
  p_limit int DEFAULT 10
)
RETURNS TABLE (
  lesson_id uuid,
  lesson_name text,
  book_name text,
  relevance_score int,
  reason text
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  WITH user_lessons AS (
    -- Get lessons the user has interacted with
    SELECT DISTINCT ual.lesson_id, l.book_id, l.tags
    FROM user_activity_log ual
    JOIN lessons l ON l.id = ual.lesson_id
    WHERE ual.user_id = p_user_id
      AND ual.activity_type IN ('lesson_view', 'lesson_listen', 'lesson_complete')
      AND ual.created_at > now() - interval '30 days'
  ),
  user_books AS (
    -- Get books the user has studied
    SELECT DISTINCT book_id
    FROM user_lessons
  ),
  user_tags AS (
    -- Get tags from lessons the user has studied
    SELECT DISTINCT unnest(tags) as tag
    FROM user_lessons
    WHERE tags IS NOT NULL
  ),
  recommended_lessons AS (
    SELECT 
      l.id as lesson_id,
      l.name as lesson_name,
      b.name as book_name,
      CASE
        -- Same book as previously studied: high score
        WHEN EXISTS (SELECT 1 FROM user_books ub WHERE ub.book_id = l.book_id) THEN 100
        -- Has tags in common: medium score
        WHEN EXISTS (
          SELECT 1 FROM user_tags ut 
          WHERE ut.tag = ANY(l.tags)
        ) THEN 50
        -- Popular lessons: low score
        ELSE (l.listen_count / 10)::int
      END as score,
      CASE
        WHEN EXISTS (SELECT 1 FROM user_books ub WHERE ub.book_id = l.book_id) 
          THEN 'Du même livre que vos cours précédents'
        WHEN EXISTS (SELECT 1 FROM user_tags ut WHERE ut.tag = ANY(l.tags))
          THEN 'Thèmes similaires à vos intérêts'
        ELSE 'Populaire sur la plateforme'
      END as reason
    FROM lessons l
    LEFT JOIN books b ON b.id = l.book_id
    WHERE 
      (l.is_hidden IS NULL OR l.is_hidden = false)
      -- Exclude lessons user has already completed
      AND NOT EXISTS (
        SELECT 1 FROM user_activity_log ual2
        WHERE ual2.user_id = p_user_id
          AND ual2.lesson_id = l.id
          AND ual2.activity_type = 'lesson_complete'
      )
    ORDER BY score DESC, l.listen_count DESC
    LIMIT p_limit
  )
  SELECT 
    rl.lesson_id,
    rl.lesson_name,
    rl.book_name,
    rl.score as relevance_score,
    rl.reason
  FROM recommended_lessons rl;
END;
$$;
