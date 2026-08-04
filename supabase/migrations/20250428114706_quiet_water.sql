/*
  # Add RLS policies and missing tables
  
  1. Changes
    - Add RLS policies for all tables
    - Add missing tables if they don't exist
    - Handle existing tables gracefully
  
  2. Security
    - Enable RLS on all tables
    - Add public read access policies
    - Add authenticated user policies where needed
*/

-- Create tables if they don't exist
DO $$ 
BEGIN
  -- Authors table
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'authors') THEN
    CREATE TABLE public.authors (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      description text,
      photo_url text,
      created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
    );
  END IF;

  -- Themes table
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'themes') THEN
    CREATE TABLE public.themes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      description text,
      created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
    );
  END IF;

  -- Books table
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'books') THEN
    CREATE TABLE public.books (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      description text,
      parent_book_id uuid REFERENCES public.books(id),
      created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
    );
  END IF;

  -- Book themes table
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'book_themes') THEN
    CREATE TABLE public.book_themes (
      book_id uuid REFERENCES public.books(id) ON DELETE CASCADE,
      theme_id uuid REFERENCES public.themes(id) ON DELETE CASCADE,
      PRIMARY KEY (book_id, theme_id)
    );
  END IF;

  -- Chapters table
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'chapters') THEN
    CREATE TABLE public.chapters (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      book_id uuid REFERENCES public.books(id) ON DELETE CASCADE,
      name text NOT NULL,
      description text,
      "order" integer NOT NULL DEFAULT 0,
      created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
    );
  END IF;

  -- Lessons table
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'lessons') THEN
    CREATE TABLE public.lessons (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      book_id uuid REFERENCES public.books(id) ON DELETE CASCADE,
      chapter_id uuid REFERENCES public.chapters(id) ON DELETE SET NULL,
      name text NOT NULL,
      description text,
      audio_url text,
      pdf_urls text[],
      author text,
      "order" integer NOT NULL DEFAULT 0,
      created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
    );
  END IF;

  -- Study groups table
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'study_groups') THEN
    CREATE TABLE public.study_groups (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      book_id uuid REFERENCES public.books(id) ON DELETE CASCADE,
      owner_name text NOT NULL,
      owner_email text NOT NULL,
      objective text,
      created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
    );
  END IF;

  -- Study group members table
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'study_group_members') THEN
    CREATE TABLE public.study_group_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      group_id uuid REFERENCES public.study_groups(id) ON DELETE CASCADE,
      name text NOT NULL,
      phone text NOT NULL,
      joined_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
    );
  END IF;

  -- Lesson progress table
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'lesson_progress') THEN
    CREATE TABLE public.lesson_progress (
      group_id uuid REFERENCES public.study_groups(id) ON DELETE CASCADE,
      lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE,
      member_id uuid REFERENCES public.study_group_members(id) ON DELETE CASCADE,
      completed_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
      PRIMARY KEY (group_id, lesson_id, member_id)
    );
  END IF;
END $$;

-- Enable RLS on all tables
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DO $$ 
BEGIN
  -- Drop author policies
  DROP POLICY IF EXISTS "Public read access" ON public.authors;
  DROP POLICY IF EXISTS "Authenticated users can create authors" ON public.authors;
  DROP POLICY IF EXISTS "Authenticated users can update authors" ON public.authors;
  DROP POLICY IF EXISTS "Authenticated users can delete authors" ON public.authors;
  
  -- Drop other policies
  DROP POLICY IF EXISTS "Public read access" ON public.themes;
  DROP POLICY IF EXISTS "Public read access" ON public.books;
  DROP POLICY IF EXISTS "Public read access" ON public.chapters;
  DROP POLICY IF EXISTS "Public read access" ON public.lessons;
  DROP POLICY IF EXISTS "Public read access" ON public.study_groups;
  DROP POLICY IF EXISTS "Public insert access" ON public.study_groups;
  DROP POLICY IF EXISTS "Public read access" ON public.study_group_members;
  DROP POLICY IF EXISTS "Public insert access" ON public.study_group_members;
  DROP POLICY IF EXISTS "Public read access" ON public.lesson_progress;
  DROP POLICY IF EXISTS "Public insert access" ON public.lesson_progress;
END $$;

-- Create RLS policies
DO $$ 
BEGIN
  -- Author policies
  CREATE POLICY "Public read access"
    ON public.authors FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Authenticated users can create authors"
    ON public.authors FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can update authors"
    ON public.authors FOR UPDATE
    TO authenticated
    USING (auth.uid() IS NOT NULL);

  CREATE POLICY "Authenticated users can delete authors"
    ON public.authors FOR DELETE
    TO authenticated
    USING (auth.uid() IS NOT NULL);

  -- Other policies
  CREATE POLICY "Public read access"
    ON public.themes FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Public read access"
    ON public.books FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Public read access"
    ON public.chapters FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Public read access"
    ON public.lessons FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Public read access"
    ON public.study_groups FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Public insert access"
    ON public.study_groups FOR INSERT
    TO public
    WITH CHECK (true);

  CREATE POLICY "Public read access"
    ON public.study_group_members FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Public insert access"
    ON public.study_group_members FOR INSERT
    TO public
    WITH CHECK (true);

  CREATE POLICY "Public read access"
    ON public.lesson_progress FOR SELECT
    TO public
    USING (true);

  CREATE POLICY "Public insert access"
    ON public.lesson_progress FOR INSERT
    TO public
    WITH CHECK (true);
END $$;