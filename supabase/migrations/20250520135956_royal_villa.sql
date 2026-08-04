/*
  # Add order field to themes table
  
  1. Changes
    - Add `order` column to themes table
    - Default to null for optional ordering
    
  2. Notes
    - Nullable integer field
    - Lower numbers appear first
*/

ALTER TABLE public.themes 
ADD COLUMN IF NOT EXISTS "order" integer DEFAULT NULL;