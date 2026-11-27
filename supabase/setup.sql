-- Positive Autism: database setup.
-- Run once in the Supabase dashboard: SQL Editor > New query > paste > Run.

-- 1. Who is an admin. Only emails listed here can change anything.
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;   -- no policies: nobody can read it through the API

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a where lower(a.email) = lower(auth.jwt() ->> 'email'))
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- 2. Stories
create table if not exists public.stories (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  image text,
  categories text[] not null default '{}',
  date date not null default current_date,
  minutes int not null default 1,
  body jsonb not null default '[]',
  published boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.stories enable row level security;
grant select on public.stories to anon, authenticated;
grant insert, update, delete on public.stories to authenticated;

drop policy if exists "read published" on public.stories;
create policy "read published" on public.stories for select using (published or public.is_admin());
drop policy if exists "admin insert" on public.stories;
create policy "admin insert" on public.stories for insert to authenticated with check (public.is_admin());
drop policy if exists "admin update" on public.stories;
create policy "admin update" on public.stories for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete" on public.stories;
create policy "admin delete" on public.stories for delete to authenticated using (public.is_admin());

-- 3. Newsletter subscribers: anyone can sign up, only admins can read
create table if not exists public.subscribers (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 120),
  email text not null unique check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);
alter table public.subscribers enable row level security;
grant insert on public.subscribers to anon, authenticated;
grant select, delete on public.subscribers to authenticated;

drop policy if exists "anyone subscribes" on public.subscribers;
create policy "anyone subscribes" on public.subscribers for insert to anon, authenticated with check (true);
drop policy if exists "admin reads" on public.subscribers;
create policy "admin reads" on public.subscribers for select to authenticated using (public.is_admin());
drop policy if exists "admin removes" on public.subscribers;
create policy "admin removes" on public.subscribers for delete to authenticated using (public.is_admin());

-- 4. Picture uploads: public to view, admin only to change
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;

drop policy if exists "admin uploads media" on storage.objects;
create policy "admin uploads media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin edits media" on storage.objects;
create policy "admin edits media" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin removes media" on storage.objects;
create policy "admin removes media" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- 5. LAST STEP: put your admin email in place of the placeholder, then run.
insert into public.admins (email) values ('YOUR_ADMIN_EMAIL') on conflict do nothing;
