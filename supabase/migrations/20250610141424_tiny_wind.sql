/*
  # Fix users table error by creating users view

  1. New Views
    - `all_users_with_roles` - Combines auth.users with user_roles to provide complete user information
  
  2. Security
    - Enable RLS on the view for authenticated users
    - Add policy for admin users to read user data
  
  3. Changes
    - Creates a comprehensive view of users with their roles
    - Allows the admin interface to properly display user management
*/

-- Create a view that combines auth.users with user_roles
CREATE OR REPLACE VIEW public.all_users_with_roles AS
SELECT 
  u.id,
  u.email,
  u.created_at,
  u.updated_at,
  u.email_confirmed_at,
  u.last_sign_in_at,
  COALESCE(
    array_agg(ur.role) FILTER (WHERE ur.role IS NOT NULL),
    ARRAY[]::text[]
  ) as roles
FROM auth.users u
LEFT JOIN public.user_roles ur ON u.id = ur.user_id
GROUP BY u.id, u.email, u.created_at, u.updated_at, u.email_confirmed_at, u.last_sign_in_at;

-- Enable RLS on the view
ALTER VIEW public.all_users_with_roles SET (security_invoker = true);

-- Create policy for admin users to read user data
CREATE POLICY "Admin users can read all users"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles admin_roles 
      WHERE admin_roles.user_id = auth.uid() 
      AND admin_roles.role = 'admin'
    )
  );