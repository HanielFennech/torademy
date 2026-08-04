/*
  # Enable Time Tracker by Default

  1. Changes
    - Update existing users to have time_tracker_enabled = true by default
    - This ensures consistency for all users, new and existing

  2. Security
    - No RLS changes needed
*/

-- Update existing users who have time tracker disabled to enable it by default
UPDATE user_settings
SET is_time_tracker_enabled = true
WHERE is_time_tracker_enabled = false OR is_time_tracker_enabled IS NULL;
