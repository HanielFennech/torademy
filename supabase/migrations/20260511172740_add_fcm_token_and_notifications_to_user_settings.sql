/*
  # Add FCM token and push notifications settings to user_settings

  1. Modified Tables
    - `user_settings`
      - `fcm_token` (text, nullable) - Firebase Cloud Messaging device token
      - `notifications_enabled` (boolean, default true) - User push notification preference

  2. Notes
    - Default notifications_enabled is true (opt-out model)
    - fcm_token is set on login from mobile devices
    - Integrates with existing user_settings table that already manages user preferences
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_settings' AND column_name = 'fcm_token'
  ) THEN
    ALTER TABLE user_settings ADD COLUMN fcm_token text;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_settings' AND column_name = 'notifications_enabled'
  ) THEN
    ALTER TABLE user_settings ADD COLUMN notifications_enabled boolean DEFAULT true;
  END IF;
END $$;
