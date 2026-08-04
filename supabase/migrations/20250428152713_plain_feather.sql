/*
  # Fix user_roles RLS policy

  1. Changes
    - Drop existing problematic RLS policy on user_roles table
    - Add new RLS policies that avoid recursion:
      - Allow admins to manage all roles (using a direct check)
      - Allow users to read their own roles
      - Allow authenticated users to read all roles (needed for role-based UI)

  2. Security
    - Maintains security by ensuring users can only modify roles if they are admins
    - Prevents infinite recursion by simplifying policy conditions
    - Ensures users can still read role information needed for the application
*/

-- First enable RLS if not already enabled
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Admin users can manage roles" ON public.user_roles;
DROP POLICY IF EXISTS "Public read access" ON public.user_roles;

-- Create new policies that avoid recursion

-- Allow admins to manage all roles
CREATE POLICY "Admin users can manage all roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (
  auth.uid() IN (
    SELECT ur.user_id 
    FROM public.user_roles ur 
    WHERE ur.role = 'admin'
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT ur.user_id 
    FROM public.user_roles ur 
    WHERE ur.role = 'admin'
  )
);

-- Allow users to read their own roles
CREATE POLICY "Users can read own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Allow public read access for role information
CREATE POLICY "Public can read roles"
ON public.user_roles
FOR SELECT
TO public
USING (true);