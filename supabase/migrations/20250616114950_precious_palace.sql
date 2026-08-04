/*
  # Add lesson comments table
  
  1. New Tables
    - `lesson_comments` - Store user comments on lessons
      - `id` (uuid, primary key)
      - `lesson_id` (uuid, references lessons.id)
      - `user_id` (uuid, references auth.users.id)
      - `user_email` (text, not null)
      - `user_name` (text, not null)
      - `content` (text, not null)
      - `created_at` (timestamp with time zone)
  
  2. Security
    - Enable RLS
    - Public read access
    - Authenticated users can create comments
    - Users can delete their own comments
    - Admins can delete any comment
*/

-- Create lesson_comments table
CREATE TABLE IF NOT EXISTS public.lesson_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email text NOT NULL,
  user_name text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.lesson_comments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Public read access" ON public.lesson_comments;
DROP POLICY IF EXISTS "Authenticated users can create comments" ON public.lesson_comments;
DROP POLICY IF EXISTS "Users can delete their own comments" ON public.lesson_comments;
DROP POLICY IF EXISTS "Admins can delete any comment" ON public.lesson_comments;

-- Create policies
CREATE POLICY "Public read access"
  ON public.lesson_comments
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can create comments"
  ON public.lesson_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their own comments"
  ON public.lesson_comments
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can delete any comment"
  ON public.lesson_comments
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND role = 'admin'
    )
  );