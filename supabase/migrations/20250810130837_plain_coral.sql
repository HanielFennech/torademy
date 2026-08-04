/*
  # Add unique constraint to user_lesson_progress table

  1. Changes
    - Add composite primary key on (user_id, lesson_id) to user_lesson_progress table
    - This enables the upsert operation with onConflict to work properly
    - Remove the existing id column as it's no longer needed with composite primary key

  2. Security
    - No changes to RLS policies needed
*/

-- First, drop the existing primary key constraint on id column
ALTER TABLE public.user_lesson_progress DROP CONSTRAINT IF EXISTS user_lesson_progress_pkey;

-- Drop the id column since we'll use composite primary key
ALTER TABLE public.user_lesson_progress DROP COLUMN IF EXISTS id;

-- Add the composite primary key constraint
ALTER TABLE public.user_lesson_progress 
ADD CONSTRAINT user_lesson_progress_pkey PRIMARY KEY (user_id, lesson_id);