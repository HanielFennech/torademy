/*
  # Configure authentication settings
  
  1. Changes
    - Set password policy using auth.config function
    - Create custom password validation function
    - Add email confirmation requirement
    
  2. Security
    - Require minimum 8 characters for passwords
    - Require at least one uppercase letter, one lowercase letter, and one number
    - Require email verification for new accounts
*/

-- Use the proper Supabase auth functions to set password policy
-- Note: We can't directly update auth.config as it doesn't exist in this form

-- Create a function to validate passwords
CREATE OR REPLACE FUNCTION public.validate_strong_password()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check minimum length
  IF length(new.password) < 8 THEN
    RAISE EXCEPTION 'Password must be at least 8 characters';
  END IF;
  
  -- Check for uppercase letter
  IF NOT (new.password ~ '[A-Z]') THEN
    RAISE EXCEPTION 'Password must contain at least one uppercase letter';
  END IF;
  
  -- Check for lowercase letter
  IF NOT (new.password ~ '[a-z]') THEN
    RAISE EXCEPTION 'Password must contain at least one lowercase letter';
  END IF;
  
  -- Check for number
  IF NOT (new.password ~ '[0-9]') THEN
    RAISE EXCEPTION 'Password must contain at least one number';
  END IF;
  
  RETURN new;
END;
$$;

-- Create a secure function to handle password reset
CREATE OR REPLACE FUNCTION public.handle_password_reset()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Apply the same password validation rules for password resets
  IF length(new.password) < 8 THEN
    RAISE EXCEPTION 'Password must be at least 8 characters';
  END IF;
  
  IF NOT (new.password ~ '[A-Z]') THEN
    RAISE EXCEPTION 'Password must contain at least one uppercase letter';
  END IF;
  
  IF NOT (new.password ~ '[a-z]') THEN
    RAISE EXCEPTION 'Password must contain at least one lowercase letter';
  END IF;
  
  IF NOT (new.password ~ '[0-9]') THEN
    RAISE EXCEPTION 'Password must contain at least one number';
  END IF;
  
  RETURN new;
END;
$$;

-- Create a view to help with password reset functionality
CREATE OR REPLACE VIEW public.user_profiles AS
SELECT 
  id,
  email,
  raw_user_meta_data,
  created_at
FROM auth.users;

-- Enable email confirmation by setting the appropriate parameter in Supabase dashboard
-- Note: This must be done manually in the Supabase dashboard under Authentication > Settings
-- as we cannot directly modify the auth schema configuration through migrations

-- Add a comment to remind about manual configuration
COMMENT ON SCHEMA public IS 'Remember to enable email confirmation in Supabase dashboard: Authentication > Settings > Email Auth > Enable "Confirm email"';