/*
  # Système de progression utilisateur

  1. New Tables
    - `user_lesson_progress`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `lesson_id` (uuid, foreign key to lessons)
      - `completed_at` (timestamp)
      - `created_at` (timestamp)
    - `user_achievements`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `achievement_type` (text: 'book_completed', 'streak', etc.)
      - `achievement_data` (jsonb: book_id, streak_count, etc.)
      - `earned_at` (timestamp)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Users can only access their own progress and achievements
    - Public read access for achievements (for leaderboards)

  3. Functions
    - Function to check book completion and award achievements
*/

-- Create user lesson progress table
CREATE TABLE IF NOT EXISTS user_lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES lessons(id) ON DELETE CASCADE,
  completed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);

-- Create user achievements table
CREATE TABLE IF NOT EXISTS user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_type text NOT NULL,
  achievement_data jsonb DEFAULT '{}',
  earned_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_lesson_progress
CREATE POLICY "Users can manage their own progress"
  ON user_lesson_progress
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_achievements
CREATE POLICY "Users can read their own achievements"
  ON user_achievements
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Public read access for achievements"
  ON user_achievements
  FOR SELECT
  TO public
  USING (true);

-- Function to check book completion and award achievements
CREATE OR REPLACE FUNCTION check_book_completion()
RETURNS TRIGGER AS $$
DECLARE
  book_id_var uuid;
  total_lessons integer;
  completed_lessons integer;
  existing_achievement uuid;
BEGIN
  -- Get the book_id for this lesson
  SELECT book_id INTO book_id_var
  FROM lessons
  WHERE id = NEW.lesson_id;

  -- Count total lessons in this book (including sub-books)
  WITH RECURSIVE book_hierarchy AS (
    SELECT id FROM books WHERE id = book_id_var
    UNION ALL
    SELECT b.id FROM books b
    INNER JOIN book_hierarchy bh ON b.parent_book_id = bh.id
  )
  SELECT COUNT(*) INTO total_lessons
  FROM lessons l
  WHERE l.book_id IN (SELECT id FROM book_hierarchy);

  -- Count completed lessons by this user in this book
  WITH RECURSIVE book_hierarchy AS (
    SELECT id FROM books WHERE id = book_id_var
    UNION ALL
    SELECT b.id FROM books b
    INNER JOIN book_hierarchy bh ON b.parent_book_id = bh.id
  )
  SELECT COUNT(*) INTO completed_lessons
  FROM user_lesson_progress ulp
  JOIN lessons l ON ulp.lesson_id = l.id
  WHERE ulp.user_id = NEW.user_id
  AND l.book_id IN (SELECT id FROM book_hierarchy);

  -- If all lessons are completed, award achievement
  IF completed_lessons = total_lessons THEN
    -- Check if achievement already exists
    SELECT id INTO existing_achievement
    FROM user_achievements
    WHERE user_id = NEW.user_id
    AND achievement_type = 'book_completed'
    AND achievement_data->>'book_id' = book_id_var::text;

    -- Only insert if achievement doesn't exist
    IF existing_achievement IS NULL THEN
      INSERT INTO user_achievements (user_id, achievement_type, achievement_data)
      VALUES (NEW.user_id, 'book_completed', jsonb_build_object('book_id', book_id_var));
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for book completion
CREATE TRIGGER check_book_completion_trigger
  AFTER INSERT ON user_lesson_progress
  FOR EACH ROW
  EXECUTE FUNCTION check_book_completion();

-- Function to get user progress summary
CREATE OR REPLACE FUNCTION get_user_progress_summary(user_id_param uuid)
RETURNS TABLE (
  total_lessons_completed integer,
  total_books_completed integer,
  current_streak integer,
  achievements jsonb
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*)::integer FROM user_lesson_progress WHERE user_id = user_id_param),
    (SELECT COUNT(*)::integer FROM user_achievements WHERE user_id = user_id_param AND achievement_type = 'book_completed'),
    0::integer, -- TODO: Calculate streak
    (SELECT COALESCE(jsonb_agg(
      jsonb_build_object(
        'type', achievement_type,
        'data', achievement_data,
        'earned_at', earned_at
      )
    ), '[]'::jsonb) FROM user_achievements WHERE user_id = user_id_param)
  ;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;