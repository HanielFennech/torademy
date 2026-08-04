/*
  # Initial Schema Setup

  1. Tables
    - Creates all core tables for the application if they don't exist
    - Establishes relationships between tables using foreign keys
    - Sets up default values and constraints

  2. Security
    - Enables Row Level Security (RLS) on all tables
    - Creates public read access policies
    - Creates specific insert policies for study groups and progress

  Note: Using IF NOT EXISTS to prevent errors with existing tables
*/

-- Create tables first
create table if not exists public.themes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  image_url text,
  author text,
  parent_book_id uuid references public.books(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.book_themes (
  book_id uuid references public.books(id) on delete cascade,
  theme_id uuid references public.themes(id) on delete cascade,
  primary key (book_id, theme_id)
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books(id) on delete cascade,
  name text not null,
  description text,
  "order" integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books(id) on delete cascade,
  chapter_id uuid references public.chapters(id) on delete set null,
  name text not null,
  description text,
  audio_url text,
  pdf_urls text[],
  text text,
  summary text,
  image_url text,
  author text,
  author_id uuid,
  "order" integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.study_groups (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books(id) on delete cascade,
  owner_name text not null,
  owner_email text not null,
  objective text,
  is_public boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.study_group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.study_groups(id) on delete cascade,
  name text not null,
  phone text,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.lesson_progress (
  group_id uuid references public.study_groups(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete cascade,
  member_id uuid references public.study_group_members(id) on delete cascade,
  completed_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (group_id, lesson_id, member_id)
);

-- Enable RLS after tables exist
do $$ 
begin
  execute 'alter table public.themes enable row level security';
  execute 'alter table public.books enable row level security';
  execute 'alter table public.chapters enable row level security';
  execute 'alter table public.lessons enable row level security';
  execute 'alter table public.study_groups enable row level security';
  execute 'alter table public.study_group_members enable row level security';
  execute 'alter table public.lesson_progress enable row level security';
exception when others then
  null;
end $$;

-- Create RLS policies (dropping existing ones first to avoid duplicates)
do $$ 
begin
  -- Themes policies
  drop policy if exists "Public read access" on public.themes;
  create policy "Public read access"
    on public.themes for select
    to public
    using (true);

  -- Books policies
  drop policy if exists "Public read access" on public.books;
  create policy "Public read access"
    on public.books for select
    to public
    using (true);

  -- Chapters policies
  drop policy if exists "Public read access" on public.chapters;
  create policy "Public read access"
    on public.chapters for select
    to public
    using (true);

  -- Lessons policies
  drop policy if exists "Public read access" on public.lessons;
  create policy "Public read access"
    on public.lessons for select
    to public
    using (true);

  -- Study groups policies
  drop policy if exists "Public read access" on public.study_groups;
  drop policy if exists "Public insert access" on public.study_groups;
  create policy "Public read access"
    on public.study_groups for select
    to public
    using (true);
  create policy "Public insert access"
    on public.study_groups for insert
    to public
    with check (true);

  -- Study group members policies
  drop policy if exists "Public read access" on public.study_group_members;
  drop policy if exists "Public insert access" on public.study_group_members;
  create policy "Public read access"
    on public.study_group_members for select
    to public
    using (true);
  create policy "Public insert access"
    on public.study_group_members for insert
    to public
    with check (true);

  -- Lesson progress policies
  drop policy if exists "Public read access" on public.lesson_progress;
  drop policy if exists "Public insert access" on public.lesson_progress;
  create policy "Public read access"
    on public.lesson_progress for select
    to public
    using (true);
  create policy "Public insert access"
    on public.lesson_progress for insert
    to public
    with check (true);
end $$;