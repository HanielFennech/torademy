/*
  # Add activeForStudyGroup field to books table
  
  1. Changes
    - Add `active_for_study_group` boolean column to books table
    - Default value is false (0)
    - Existing books will have this field set to false
    
  2. Notes
    - Only books with active_for_study_group = true will appear in study group creation
    - Admins can control which books are available for study groups
*/

-- Add active_for_study_group column to books table
ALTER TABLE public.books
ADD COLUMN IF NOT EXISTS active_for_study_group boolean DEFAULT false;

-- Add comment to explain the field
COMMENT ON COLUMN public.books.active_for_study_group IS 'Determines if this book can be selected when creating study groups';