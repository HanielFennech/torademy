/*
  # Create Azkarot (Memorial Commemorations) Table

  1. New Tables
    - `azkarot`
      - `id` (uuid, primary key) - Unique identifier
      - `user_id` (uuid) - References auth.users
      - `deceased_name_hebrew` (text) - Hebrew name of deceased
      - `deceased_name_relation` (text) - "ben" or "bat"
      - `mother_name_hebrew` (text) - Hebrew name of mother
      - `death_date` (date) - Gregorian date of death
      - `burial_date` (date) - Gregorian date of burial
      - `death_date_hebrew` (text) - Hebrew date of death
      - `burial_date_hebrew` (text) - Hebrew date of burial
      - `shiva_date` (date) - 7 days commemoration (from burial)
      - `shloshim_date` (date) - 30 days commemoration (from death)
      - `eleven_months_date` (date) - 11 months commemoration
      - `first_year_date` (date) - First year anniversary (Yahrtzeit)
      - `notifications_enabled` (boolean) - Enable reminders
      - `notes` (text) - Optional notes
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `azkarot` table
    - Add policy for users to read their own azkarot
    - Add policy for users to insert their own azkarot
    - Add policy for users to update their own azkarot
    - Add policy for users to delete their own azkarot

  3. Indexes
    - Index on user_id for fast lookups
    - Index on death_date for sorting
*/

CREATE TABLE IF NOT EXISTS azkarot (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  deceased_name_hebrew text NOT NULL,
  deceased_name_relation text NOT NULL CHECK (deceased_name_relation IN ('ben', 'bat')),
  mother_name_hebrew text NOT NULL,
  death_date date NOT NULL,
  burial_date date NOT NULL,
  death_date_hebrew text NOT NULL,
  burial_date_hebrew text NOT NULL,
  shiva_date date NOT NULL,
  shloshim_date date NOT NULL,
  eleven_months_date date NOT NULL,
  first_year_date date NOT NULL,
  notifications_enabled boolean DEFAULT false,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE azkarot ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own azkarot"
  ON azkarot FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own azkarot"
  ON azkarot FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own azkarot"
  ON azkarot FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own azkarot"
  ON azkarot FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_azkarot_user_id ON azkarot(user_id);
CREATE INDEX IF NOT EXISTS idx_azkarot_death_date ON azkarot(death_date);
CREATE INDEX IF NOT EXISTS idx_azkarot_first_year_date ON azkarot(first_year_date);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_azkarot_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_azkarot_updated_at
  BEFORE UPDATE ON azkarot
  FOR EACH ROW
  EXECUTE FUNCTION update_azkarot_updated_at();