/*
  # Add unique constraint to lesson_embeddings_log

  1. Changes
    - Add unique constraint on lesson_id to prevent duplicates
    - This allows ON CONFLICT clauses to work in the embedding generation script
*/

-- Add unique constraint if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'lesson_embeddings_log_lesson_id_key'
  ) THEN
    ALTER TABLE lesson_embeddings_log
    ADD CONSTRAINT lesson_embeddings_log_lesson_id_key UNIQUE (lesson_id);
  END IF;
END $$;
