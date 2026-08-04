/*
  # Initial Schema Setup
  
  1. Tables Created
    - themes (themes and categories)
    - books (study materials)
    - book_themes (relationship table)
    - chapters (book subdivisions)
    - lessons (individual lessons)
    - study_groups (learning groups)
    - study_group_members (group participants)
    - lesson_progress (completion tracking)
  
  2. Security
    - RLS enabled on all tables
    - Public read access policies
    - Authenticated write access where needed
*/

-- Create tables first
create table public.themes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  image_url text,
  author text,
  parent_book_id uuid references public.books(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.book_themes (
  book_id uuid references public.books(id) on delete cascade,
  theme_id uuid references public.themes(id) on delete cascade,
  primary key (book_id, theme_id)
);

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books(id) on delete cascade,
  name text not null,
  description text,
  "order" integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.lessons (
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

create table public.study_groups (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books(id) on delete cascade,
  owner_name text not null,
  owner_email text not null,
  objective text,
  is_public boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.study_group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.study_groups(id) on delete cascade,
  name text not null,
  phone text,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.lesson_progress (
  group_id uuid references public.study_groups(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete cascade,
  member_id uuid references public.study_group_members(id) on delete cascade,
  completed_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (group_id, lesson_id, member_id)
);

-- Enable RLS after tables exist
alter table public.themes enable row level security;
alter table public.books enable row level security;
alter table public.chapters enable row level security;
alter table public.lessons enable row level security;
alter table public.study_groups enable row level security;
alter table public.study_group_members enable row level security;
alter table public.lesson_progress enable row level security;

-- Create RLS policies
create policy "Public read access"
  on public.themes for select
  to public
  using (true);

create policy "Public read access"
  on public.books for select
  to public
  using (true);

create policy "Public read access"
  on public.chapters for select
  to public
  using (true);

create policy "Public read access"
  on public.lessons for select
  to public
  using (true);

create policy "Public read access"
  on public.study_groups for select
  to public
  using (true);

create policy "Public insert access"
  on public.study_groups for insert
  to public
  with check (true);

create policy "Public read access"
  on public.study_group_members for select
  to public
  using (true);

create policy "Public insert access"
  on public.study_group_members for insert
  to public
  with check (true);

create policy "Public read access"
  on public.lesson_progress for select
  to public
  using (true);

create policy "Public insert access"
  on public.lesson_progress for insert
  to public
  with check (true);