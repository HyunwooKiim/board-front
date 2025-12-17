-- Add is_deleted column to comments table
alter table public.comments add column if not exists is_deleted boolean default false;
