/*
  # Add lesson tags system

  1. New Tables
    - `lesson_tags` - Junction table for lessons and tags
  2. Schema Changes
    - Add `tags` column to lessons table as text array
  3. Security
    - Enable RLS on lesson_tags table
    - Add policies for public read access
    - Add policies for authenticated users to manage tags
*/

-- Add tags column to lessons table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lessons' AND column_name = 'tags'
  ) THEN
    ALTER TABLE lessons ADD COLUMN tags text[] DEFAULT '{}';
  END IF;
END $$;

-- Create lesson_tags junction table if it doesn't exist
CREATE TABLE IF NOT EXISTS lesson_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid REFERENCES lessons(id) ON DELETE CASCADE,
  tag_name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(lesson_id, tag_name)
);

-- Enable RLS
ALTER TABLE lesson_tags ENABLE ROW LEVEL SECURITY;

-- Add policies for lesson_tags
CREATE POLICY "Public read access on lesson_tags"
  ON lesson_tags
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can manage lesson tags"
  ON lesson_tags
  FOR ALL
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_lesson_tags_tag_name ON lesson_tags(tag_name);
CREATE INDEX IF NOT EXISTS idx_lesson_tags_lesson_id ON lesson_tags(lesson_id);
CREATE INDEX IF NOT EXISTS idx_lessons_tags ON lessons USING GIN(tags);