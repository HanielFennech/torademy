/*
  # Configure Auth Settings for Email Verification and Password Reset
  
  1. Changes
    - Enable email confirmation for new signups
    - Set password requirements
    - Configure SMTP settings for email delivery
    
  2. Security
    - Enforce stronger passwords
    - Require email verification
    - Enable password recovery
*/

-- This migration doesn't modify the database schema directly
-- Instead, it documents the auth settings that need to be configured in the Supabase dashboard

-- The following settings should be configured in the Supabase dashboard:
-- 1. Auth > Email Templates:
--    - Customize the email templates for confirmation and password reset
--
-- 2. Auth > URL Configuration:
--    - Site URL: Your production URL
--    - Redirect URLs: Add your development and production URLs
--
-- 3. Auth > Email Auth:
--    - Enable "Confirm email" setting
--    - Set minimum password length to 8
--    - Enable "Use secure password" setting
--
-- 4. Auth > SMTP:
--    - Configure your SMTP server settings
--    - Set sender name and email address
--
-- Note: These settings must be configured manually in the Supabase dashboard
-- as they cannot be set via SQL migrations.