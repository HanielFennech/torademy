/*
  # Create Heshbon (Time Tracking) System
  
  1. New Tables
    - `time_tracking_sessions` - Store individual tracking sessions
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `activity_type` (text: Torah, Tefila, Travail, Repas, Loisirs, Dodo)
      - `category` (text: Kodesh, Life, Rest)
      - `started_at` (timestamptz)
      - `ended_at` (timestamptz, nullable)
      - `duration_seconds` (int, computed)
      - `lesson_id` (uuid, nullable - for auto-tracked media)
      - `notes` (text, nullable)
      - `created_at` (timestamptz)
  
  2. User Settings
    - Add `is_time_tracker_enabled` boolean to user_settings
  
  3. Security
    - Enable RLS on time_tracking_sessions
    - Users can only access their own sessions
  
  4. Functions
    - get_daily_time_summary(user_id, date) - Return breakdown by category
    - get_active_session(user_id) - Get currently running session
    - stop_active_sessions(user_id) - Stop all active sessions before starting new one
*/

-- Add time tracker toggle to user_settings (enabled by default)
ALTER TABLE user_settings
ADD COLUMN IF NOT EXISTS is_time_tracker_enabled boolean DEFAULT true;

-- Create time tracking sessions table
CREATE TABLE IF NOT EXISTS time_tracking_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type text NOT NULL CHECK (activity_type IN ('Torah', 'Tefila', 'Travail', 'Repas', 'Loisirs', 'Dodo')),
  category text NOT NULL CHECK (category IN ('Kodesh', 'Life', 'Rest')),
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  duration_seconds int,
  lesson_id uuid REFERENCES lessons(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE time_tracking_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own time tracking sessions"
  ON time_tracking_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own time tracking sessions"
  ON time_tracking_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own time tracking sessions"
  ON time_tracking_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own time tracking sessions"
  ON time_tracking_sessions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_time_tracking_user_date 
  ON time_tracking_sessions(user_id, started_at DESC);

CREATE INDEX IF NOT EXISTS idx_time_tracking_active 
  ON time_tracking_sessions(user_id, ended_at) 
  WHERE ended_at IS NULL;

-- Trigger to compute duration when session ends
CREATE OR REPLACE FUNCTION compute_session_duration()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.ended_at IS NOT NULL AND OLD.ended_at IS NULL THEN
    NEW.duration_seconds := EXTRACT(EPOCH FROM (NEW.ended_at - NEW.started_at))::int;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_compute_duration
  BEFORE UPDATE ON time_tracking_sessions
  FOR EACH ROW
  EXECUTE FUNCTION compute_session_duration();

-- Function: Get active session for user
CREATE OR REPLACE FUNCTION get_active_session(p_user_id uuid)
RETURNS TABLE (
  id uuid,
  activity_type text,
  category text,
  started_at timestamptz,
  lesson_id uuid,
  notes text
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ts.id,
    ts.activity_type,
    ts.category,
    ts.started_at,
    ts.lesson_id,
    ts.notes
  FROM time_tracking_sessions ts
  WHERE ts.user_id = p_user_id
    AND ts.ended_at IS NULL
  ORDER BY ts.started_at DESC
  LIMIT 1;
END;
$$;

-- Function: Stop all active sessions
CREATE OR REPLACE FUNCTION stop_active_sessions(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE time_tracking_sessions
  SET ended_at = now()
  WHERE user_id = p_user_id
    AND ended_at IS NULL;
END;
$$;

-- Function: Get daily time summary
CREATE OR REPLACE FUNCTION get_daily_time_summary(
  p_user_id uuid,
  p_date date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  category text,
  total_seconds bigint,
  activity_breakdown jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  WITH day_sessions AS (
    SELECT 
      ts.category,
      ts.activity_type,
      CASE 
        WHEN ts.ended_at IS NULL THEN EXTRACT(EPOCH FROM (now() - ts.started_at))::bigint
        ELSE ts.duration_seconds
      END as seconds
    FROM time_tracking_sessions ts
    WHERE ts.user_id = p_user_id
      AND DATE(ts.started_at AT TIME ZONE 'UTC') = p_date
  )
  SELECT 
    ds.category,
    SUM(ds.seconds) as total_seconds,
    jsonb_object_agg(ds.activity_type, SUM(ds.seconds)) as activity_breakdown
  FROM day_sessions ds
  GROUP BY ds.category;
END;
$$;

-- Function: Get timeline for a day
CREATE OR REPLACE FUNCTION get_daily_timeline(
  p_user_id uuid,
  p_date date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  id uuid,
  activity_type text,
  category text,
  started_at timestamptz,
  ended_at timestamptz,
  duration_seconds int,
  lesson_id uuid,
  lesson_name text,
  notes text
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ts.id,
    ts.activity_type,
    ts.category,
    ts.started_at,
    ts.ended_at,
    CASE 
      WHEN ts.ended_at IS NULL THEN EXTRACT(EPOCH FROM (now() - ts.started_at))::int
      ELSE ts.duration_seconds
    END as duration_seconds,
    ts.lesson_id,
    l.name as lesson_name,
    ts.notes
  FROM time_tracking_sessions ts
  LEFT JOIN lessons l ON l.id = ts.lesson_id
  WHERE ts.user_id = p_user_id
    AND DATE(ts.started_at AT TIME ZONE 'UTC') = p_date
  ORDER BY ts.started_at ASC;
END;
$$;