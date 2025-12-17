-- Disable RLS because we are handling Auth in the Main Application Layer (Next.js API)
-- and not using Supabase Auth.
alter table public.users disable row level security;
alter table public.articles disable row level security;
alter table public.comments disable row level security;
