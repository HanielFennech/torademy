/*
  # Fix infinite recursion in user_roles RLS policies

  1. Problem
    - The "Admin users can manage roles" policy creates infinite recursion
    - It tries to check admin role while accessing the user_roles table itself

  2. Solution
    - Drop the problematic policy that causes recursion
    - Create simpler, non-recursive policies
    - Users can read their own roles
    - Only allow role management through service role or specific functions

  3. Security
    - Maintain security by allowing users to read only their own roles
    - Remove the recursive admin check that causes the infinite loop
    - Admin operations should be handled server-side or through service role
*/

-- Drop the problematic policy that causes infinite recursion
DROP POLICY IF EXISTS "Admin users can manage roles" ON user_roles;

-- Drop the policy that references user_roles table in a complex way
DROP POLICY IF EXISTS "Admin users can read all users" ON user_roles;

-- Create a simple policy for users to read their own roles
DROP POLICY IF EXISTS "Users can read own roles" ON user_roles;
CREATE POLICY "Users can read own roles"
  ON user_roles
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Keep the public read policy as is (it's safe)
-- "Public can read roles" policy is already present and safe

-- For admin operations, they should be handled through:
-- 1. Service role operations (bypasses RLS)
-- 2. Specific functions with security definer
-- 3. Direct database access for admin users

-- Note: Admin role management should be done server-side or through
-- service role to avoid RLS recursion issues