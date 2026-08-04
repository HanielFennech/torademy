/*
  # Create KLCJ Content Management Tables

  1. New Tables
    - `klcj_announcements`
      - `id` (uuid, primary key)
      - `title` (text)
      - `content` (text)
      - `date` (date)
      - `is_active` (boolean)
      - `order_index` (integer)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `klcj_schedules`
      - `id` (uuid, primary key)
      - `day_of_week` (text)
      - `prayer_type` (text) - Shaharit, Minha, Arvit
      - `time` (text)
      - `is_active` (boolean)
      - `order_index` (integer)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `klcj_programs`
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text)
      - `day_time` (text)
      - `teacher` (text)
      - `is_active` (boolean)
      - `order_index` (integer)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Public can read active items
    - Only authenticated admins can modify
*/

-- Create KLCJ Announcements Table
CREATE TABLE IF NOT EXISTS klcj_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  date date DEFAULT CURRENT_DATE,
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create KLCJ Schedules Table
CREATE TABLE IF NOT EXISTS klcj_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week text NOT NULL,
  prayer_type text NOT NULL,
  time text NOT NULL,
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create KLCJ Programs Table
CREATE TABLE IF NOT EXISTS klcj_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  day_time text NOT NULL,
  teacher text,
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE klcj_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE klcj_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE klcj_programs ENABLE ROW LEVEL SECURITY;

-- Policies for klcj_announcements
CREATE POLICY "Anyone can view active announcements"
  ON klcj_announcements FOR SELECT
  TO public
  USING (is_active = true);

CREATE POLICY "Admins can manage announcements"
  ON klcj_announcements FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Policies for klcj_schedules
CREATE POLICY "Anyone can view active schedules"
  ON klcj_schedules FOR SELECT
  TO public
  USING (is_active = true);

CREATE POLICY "Admins can manage schedules"
  ON klcj_schedules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Policies for klcj_programs
CREATE POLICY "Anyone can view active programs"
  ON klcj_programs FOR SELECT
  TO public
  USING (is_active = true);

CREATE POLICY "Admins can manage programs"
  ON klcj_programs FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_klcj_announcements_active ON klcj_announcements(is_active, date DESC);
CREATE INDEX IF NOT EXISTS idx_klcj_schedules_active ON klcj_schedules(is_active, order_index);
CREATE INDEX IF NOT EXISTS idx_klcj_programs_active ON klcj_programs(is_active, order_index);