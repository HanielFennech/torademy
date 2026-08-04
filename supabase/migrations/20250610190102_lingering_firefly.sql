/*
  # Fix user permissions by creating a proper users view
  
  1. Changes
    - Drop the existing all_users_with_roles view if it exists
    - Create a new view that uses only accessible tables
    - Add proper RLS policies for user_roles table
    
  2. Security
    - Only admin users can read user roles
    - Use only public schema tables that we have access to
*/

-- Drop the existing view if it exists
DROP VIEW IF EXISTS public.all_users_with_roles;

-- Create a simpler view that only uses user_roles table
-- This avoids the auth.users table permission issues
CREATE VIEW public.user_roles_view AS
SELECT 
  ur.user_id as id,
  ur.user_id,
  array_agg(ur.role) as roles,
  min(ur.created_at) as created_at
FROM public.user_roles ur
GROUP BY ur.user_id;

-- Enable RLS on the view (this will inherit from user_roles table)
-- Views don't have their own RLS, they use the underlying table's RLS

-- Ensure user_roles table has proper admin-only access policy
DROP POLICY IF EXISTS "Admin users can read all user roles" ON public.user_roles;

CREATE POLICY "Admin users can read all user roles"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 
      FROM public.user_roles admin_check
      WHERE admin_check.user_id = auth.uid() 
      AND admin_check.role = 'admin'
    )
  );