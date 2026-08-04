/*
  # Add RLS policies for themes table

  1. Changes
    - Add policies to allow authenticated users to perform CRUD operations on themes table
    
  2. Security
    - Enable RLS policies for INSERT, UPDATE, and DELETE operations
    - Only authenticated users can modify themes
*/

-- Add INSERT policy
create policy "Authenticated users can create themes"
  on public.themes
  for insert
  to authenticated
  with check (true);

-- Add UPDATE policy
create policy "Authenticated users can update themes"
  on public.themes
  for update
  to authenticated
  using (true)
  with check (true);

-- Add DELETE policy
create policy "Authenticated users can delete themes"
  on public.themes
  for delete
  to authenticated
  using (true);