-- Enable UUID extension (if we were using UUIDs, but we use Serial for spec compliance, though good to have)
create extension if not exists "uuid-ossp";

-- Users Table
create table if not exists public.users (
  id serial primary key,
  username text not null unique,
  password text not null, -- bcrypted hash
  nickname text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Articles Table
create table if not exists public.articles (
  id serial primary key,
  board_id bigint not null,
  author_id int references public.users(id) on delete cascade not null,
  title text not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Comments Table
create table if not exists public.comments (
  id serial primary key,
  article_id int references public.articles(id) on delete cascade not null,
  author_id int references public.users(id) on delete cascade not null,
  parent_id int references public.comments(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies (Optional but recommended, though we access via service key or server api)
-- For this "Next.js Backend" approach, we might bypass RLS by using service role key or just public access if handled by API.
-- However, standard Supabase usage implies RLS.
-- Since we do auth manually in Next.js, we should probably disable RLS or allow public operations and handle security in API.
alter table public.users enable row level security;
alter table public.articles enable row level security;
alter table public.comments enable row level security;

-- Allow all access for now as the API handles permissions
create policy "Enable access to all users" on public.users for all using (true);
create policy "Enable access to all users" on public.articles for all using (true);
create policy "Enable access to all users" on public.comments for all using (true);
