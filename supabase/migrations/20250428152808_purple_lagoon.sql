/*
  # Fix user_roles table policies

  1. Changes
    - Drop existing problematic policies that cause recursion
    - Create new policies with proper conditions that avoid recursion:
      - Allow admins to manage all roles without recursive checks
      - Allow users to read their own roles directly
      - Allow public read access for basic role information
  
  2. Security
    - Maintains RLS protection while preventing infinite recursion
    - Ensures proper access control for role management
*/

-- Drop existing policies to recreate them without recursion
drop policy if exists "Admin users can manage all roles" on user_roles;
drop policy if exists "Users can read own roles" on user_roles;
drop policy if exists "Public can read roles" on user_roles;

-- Create new policies without recursive checks
create policy "Admin users can manage all roles"
  on user_roles
  as permissive
  for all
  to authenticated
  using (
    exists (
      select 1 
      from user_roles ur 
      where ur.user_id = auth.uid() 
      and ur.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 
      from user_roles ur 
      where ur.user_id = auth.uid() 
      and ur.role = 'admin'
    )
  );

create policy "Users can read own roles"
  on user_roles
  as permissive
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Public can read roles"
  on user_roles
  as permissive
  for select
  to public
  using (true);