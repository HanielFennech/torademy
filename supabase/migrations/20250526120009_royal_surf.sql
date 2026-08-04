/*
  # Add is_hidden field to themes, books and lessons
  
  1. Changes
    - Add is_hidden boolean column to themes table
    - Add is_hidden boolean column to books table
    - Add is_hidden boolean column to lessons table
    
  2. Notes
    - Default value is false (visible)
    - Existing records will be visible
*/

-- Add is_hidden column to themes
ALTER TABLE public.themes
ADD COLUMN IF NOT EXISTS is_hidden boolean DEFAULT false;

-- Add is_hidden column to books
ALTER TABLE public.books
ADD COLUMN IF NOT EXISTS is_hidden boolean DEFAULT false;

-- Add is_hidden column to lessons
ALTER TABLE public.lessons
ADD COLUMN IF NOT EXISTS is_hidden boolean DEFAULT false;