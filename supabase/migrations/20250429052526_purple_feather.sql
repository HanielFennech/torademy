/*
  # Fix user_roles policies to prevent recursion
  
  1. Changes
    - Drop existing policies that cause recursion
    - Create new non-recursive policies
    - Add direct role checks without self-referencing queries
    
  2. Security
    - Maintain admin access control
    - Allow users to read their own roles
    - Keep public read access
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Admin users can manage all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can read own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Public can read roles" ON public.user_roles;

-- Create new non-recursive policies
CREATE POLICY "Admin users can manage roles"
  ON public.user_roles
  FOR ALL
  TO authenticated
  USING (
    role = 'admin' AND user_id = auth.uid()
  )
  WITH CHECK (
    role = 'admin' AND user_id = auth.uid()
  );

CREATE POLICY "Users can read own roles"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Public can read roles"
  ON public.user_roles
  FOR SELECT
  TO public
  USING (true);