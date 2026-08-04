/*
  # Add Tradition Field to Azkarot Table

  1. Changes
    - Add `tradition` column to `azkarot` table
      - Stores yahrtzeit calculation tradition (sephardic or ashkenazi)
      - Affects Adar month calculations for simple to leap year transitions
      - Default: 'sephardic'

  2. Notes
    - Sephardic tradition: Death in Adar of simple year → Adar II in leap year
    - Ashkenazi tradition: Death in Adar of simple year → Adar I in leap year
*/

-- Add tradition column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'azkarot' AND column_name = 'tradition'
  ) THEN
    ALTER TABLE azkarot ADD COLUMN tradition text DEFAULT 'sephardic' CHECK (tradition IN ('sephardic', 'ashkenazi'));
  END IF;
END $$;
