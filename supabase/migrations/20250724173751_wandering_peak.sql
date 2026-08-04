/*
  # Remove unique constraint on study group members

  1. Changes
    - Remove unique constraint on (group_id, name) from study_group_members table
    - Allow same person to choose multiple lessons in a study group

  2. Security
    - Maintain existing RLS policies
    - No changes to permissions
*/

-- Remove the unique constraint that prevents same person from choosing multiple lessons
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'study_group_members_group_id_name_key' 
    AND table_name = 'study_group_members'
  ) THEN
    ALTER TABLE study_group_members DROP CONSTRAINT study_group_members_group_id_name_key;
  END IF;
END $$;