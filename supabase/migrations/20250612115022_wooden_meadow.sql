/*
  # Fix infinite recursion in user_roles RLS policies

  1. Problem
    - The current RLS policy for admin access creates infinite recursion
    - Policy checks user_roles table while protecting user_roles table
    - This causes the "infinite recursion detected" error

  2. Solution
    - Remove the problematic recursive policy
    - Keep simple, non-recursive policies
    - Ensure users can read their own roles
    - Allow public read access for basic functionality

  3. Changes
    - Drop the recursive admin policy
    - Keep the user's own roles policy
    - Keep public read access policy
*/

-- Drop the problematic recursive policy that causes infinite recursion
DROP POLICY IF EXISTS "Authenticated users can read user roles for admin functions" ON user_roles;

-- Keep the simple policies that don't cause recursion
-- The "Users can read own roles" policy is fine as it uses uid() directly
-- The "Public read access for user roles" policy is also fine

-- If we need admin functionality, we can handle it at the application level
-- or create a separate admin check that doesn't rely on querying user_roles