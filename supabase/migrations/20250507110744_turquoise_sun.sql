/*
  # Fix lesson stats counter and duplicates
  
  1. Changes
    - Add function to safely increment counters
    - Remove duplicate records keeping most recent
    - Add unique constraint on lesson_id
    
  2. Notes
    - Uses created_at to determine most recent record
    - Safely handles null values
*/

-- Create function to safely increment counter
CREATE OR REPLACE FUNCTION increment_counter(row_id uuid, field_name text)
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  current_value integer;
BEGIN
  EXECUTE format('
    SELECT %I 
    FROM lesson_stats 
    WHERE id = $1
  ', field_name)
  INTO current_value
  USING row_id;
  
  RETURN COALESCE(current_value, 0) + 1;
END;
$$;

-- Clean up duplicates and add unique constraint
DO $$ 
BEGIN
  -- First, clean up any duplicate records by keeping only the most recent one
  DELETE FROM lesson_stats ls1
  WHERE EXISTS (
    SELECT 1
    FROM lesson_stats ls2
    WHERE ls2.lesson_id = ls1.lesson_id
    AND ls2.created_at > ls1.created_at
  );

  -- Then add the unique constraint
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.table_constraints 
    WHERE constraint_name = 'lesson_stats_lesson_id_key'
  ) THEN
    ALTER TABLE lesson_stats
    ADD CONSTRAINT lesson_stats_lesson_id_key UNIQUE (lesson_id);
  END IF;
END $$;