/*
  # Add classic_books column to seder_yomi_subscriptions

  1. Changes
    - Add `classic_books` column to `seder_yomi_subscriptions` table
    - Column type: jsonb to store the classic books selection object
    - Default value: null (optional field)

  2. Purpose
    - Store which classic books are selected when type is 'classic'
    - Allows tracking of hokLeisrael, dafYomi, and michnaBeroura selections
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seder_yomi_subscriptions' AND column_name = 'classic_books'
  ) THEN
    ALTER TABLE public.seder_yomi_subscriptions ADD COLUMN classic_books jsonb;
  END IF;
END $$;