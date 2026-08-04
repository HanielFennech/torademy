/*
  # Add 13 Months Date to Azkarot Table

  1. Changes
    - Add `thirteen_months_date` (date, nullable) - 13 months commemoration for leap years
    - Add `thirteen_months_date_hebrew` (text, nullable) - Hebrew date for 13 months

  2. Notes
    - This field is optional and only populated when the first year after death is a Hebrew leap year
    - Leap years have 13 months (with two Adar months: Adar I and Adar II)
    - This provides an additional memorial option during leap years
*/

-- Add thirteen_months_date column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'azkarot' AND column_name = 'thirteen_months_date'
  ) THEN
    ALTER TABLE azkarot ADD COLUMN thirteen_months_date date;
  END IF;
END $$;

-- Add thirteen_months_date_hebrew column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'azkarot' AND column_name = 'thirteen_months_date_hebrew'
  ) THEN
    ALTER TABLE azkarot ADD COLUMN thirteen_months_date_hebrew text;
  END IF;
END $$;