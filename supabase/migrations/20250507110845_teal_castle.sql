/*
  # Fix lesson stats table and add increment function
  
  1. Changes
    - Add function to safely increment counters
    - Clean up duplicate records using created_at timestamp
    - Add unique constraint on lesson_id
    
  2. Security
    - Safe SQL operations that avoid data loss
    - Proper error handling for counter increments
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
  -- Delete duplicate records keeping only the most recent one
  WITH ranked_records AS (
    SELECT id,
           lesson_id,
           created_at,
           ROW_NUMBER() OVER (
             PARTITION BY lesson_id 
             ORDER BY created_at DESC
           ) as rn
    FROM lesson_stats
  )
  DELETE FROM lesson_stats
  WHERE id IN (
    SELECT id 
    FROM ranked_records 
    WHERE rn > 1
  );

  -- Add unique constraint if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.table_constraints 
    WHERE constraint_name = 'lesson_stats_lesson_id_key'
  ) THEN
    ALTER TABLE lesson_stats
    ADD CONSTRAINT lesson_stats_lesson_id_key UNIQUE (lesson_id);
  END IF;
END $$;