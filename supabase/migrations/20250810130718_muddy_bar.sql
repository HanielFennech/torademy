/*
  # Fix user achievements RLS policies

  1. Security Updates
    - Update RLS policies for user_achievements table to allow proper insertion
    - Ensure authenticated users can create their own achievements
    - Allow the trigger function to insert achievements automatically
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read their own achievements" ON user_achievements;
DROP POLICY IF EXISTS "Public read access for achievements" ON user_achievements;

-- Create proper RLS policies for user_achievements
CREATE POLICY "Users can read their own achievements"
  ON user_achievements
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Public read access for achievements"
  ON user_achievements
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "System can insert achievements"
  ON user_achievements
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Update the trigger function to use security definer
CREATE OR REPLACE FUNCTION check_book_completion()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql AS $$
DECLARE
  total_lessons INTEGER;
  completed_lessons INTEGER;
  book_record RECORD;
BEGIN
  -- Get the lesson's book_id
  SELECT book_id INTO book_record FROM lessons WHERE id = NEW.lesson_id;
  
  IF book_record.book_id IS NULL THEN
    RETURN NEW;
  END IF;
  
  -- Count total lessons in the book
  SELECT COUNT(*) INTO total_lessons
  FROM lessons
  WHERE book_id = book_record.book_id AND is_hidden = false;
  
  -- Count completed lessons by this user in the book
  SELECT COUNT(*) INTO completed_lessons
  FROM user_lesson_progress ulp
  JOIN lessons l ON ulp.lesson_id = l.id
  WHERE l.book_id = book_record.book_id 
    AND ulp.user_id = NEW.user_id
    AND l.is_hidden = false;
  
  -- If all lessons are completed, create achievement
  IF completed_lessons = total_lessons THEN
    INSERT INTO user_achievements (user_id, achievement_type, achievement_data)
    VALUES (
      NEW.user_id,
      'book_completed',
      jsonb_build_object('book_id', book_record.book_id, 'total_lessons', total_lessons)
    )
    ON CONFLICT (user_id, achievement_type, (achievement_data->>'book_id')) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;