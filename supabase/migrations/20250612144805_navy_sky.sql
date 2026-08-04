/*
  # Fix Seder Yomi Progress Policies

  1. Ensure proper RLS policies for seder_yomi_progress table
  2. Allow users to manage their own progress
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can manage their own progress" ON seder_yomi_progress;

-- Create comprehensive policies for seder_yomi_progress
CREATE POLICY "Users can view their own progress"
  ON seder_yomi_progress
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM seder_yomi_subscriptions s
      WHERE s.id = seder_yomi_progress.subscription_id 
      AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own progress"
  ON seder_yomi_progress
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM seder_yomi_subscriptions s
      WHERE s.id = seder_yomi_progress.subscription_id 
      AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own progress"
  ON seder_yomi_progress
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM seder_yomi_subscriptions s
      WHERE s.id = seder_yomi_progress.subscription_id 
      AND s.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM seder_yomi_subscriptions s
      WHERE s.id = seder_yomi_progress.subscription_id 
      AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own progress"
  ON seder_yomi_progress
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM seder_yomi_subscriptions s
      WHERE s.id = seder_yomi_progress.subscription_id 
      AND s.user_id = auth.uid()
    )
  );