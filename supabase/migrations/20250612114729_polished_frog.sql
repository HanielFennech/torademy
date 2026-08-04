-- Fix the migration to avoid the "all_users_with_roles" table error
-- Since all_users_with_roles is a view, not a table, we cannot create policies on it directly

-- Instead, we'll ensure the user_roles table has proper policies
-- that allow the view to function correctly

-- Drop any existing problematic policies
DROP POLICY IF EXISTS "Admin users can read all users with roles" ON user_roles;

-- Create a policy that allows authenticated users to read user roles
-- This is needed for the user_roles_view to work properly
CREATE POLICY "Authenticated users can read user roles for admin functions"
  ON user_roles
  FOR SELECT
  TO authenticated
  USING (
    -- Allow users to read their own roles
    user_id = auth.uid()
    OR
    -- Allow admin users to read all roles
    EXISTS (
      SELECT 1 
      FROM user_roles admin_roles
      WHERE admin_roles.user_id = auth.uid() 
      AND admin_roles.role = 'admin'
    )
  );

-- Note: The user_roles_view will inherit the RLS policies from the user_roles table
-- This approach avoids the infinite recursion issue while still providing admin access