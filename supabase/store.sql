-- Positive Autism: online store and dashboard.
-- Run AFTER setup.sql, once, in the Supabase SQL Editor.

create table if not exists public.products (
  id bigint primary key,
  slug text not null unique,
  name text not null,
  summary text not null default '',
  description jsonb not null default '[]',
  price_cents int not null default 500 check (price_cents >= 0),
  image text,
  categories text[] not null default '{}',
  published boolean not null default true,
  file_path text,
  has_file boolean generated always as (file_path is not null) stored,
  created_at timestamptz not null default now()
);
alter table public.products enable row level security;
-- visitors may read everything except where the paid file is kept
revoke all on public.products from anon, authenticated;
grant select (id, slug, name, summary, description, price_cents, image, categories, published, has_file, created_at) on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
drop policy if exists "read products" on public.products;
create policy "read products" on public.products for select using (published or public.is_admin());
drop policy if exists "admin writes products" on public.products;
create policy "admin writes products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Orders are written only by the checkout functions (service role). Admins can read them.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity,
  email text,
  name text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'refunded')),
  total_cents int not null,
  stripe_session_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id bigint references public.products (id) on delete set null,
  name text not null,
  price_cents int not null
);
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
revoke all on public.orders, public.order_items from anon, authenticated;
grant select on public.orders, public.order_items to authenticated;
grant all on public.orders, public.order_items to service_role;
grant select on public.products to service_role;
drop policy if exists "admin reads orders" on public.orders;
create policy "admin reads orders" on public.orders for select to authenticated using (public.is_admin());
drop policy if exists "admin reads items" on public.order_items;
create policy "admin reads items" on public.order_items for select to authenticated using (public.is_admin());

-- Anonymous page views (a random id kept in the visitor's browser, no names or addresses)
create table if not exists public.events (
  id bigint generated always as identity primary key,
  visitor text not null check (char_length(visitor) between 8 and 64),
  path text not null check (char_length(path) <= 200),
  created_at timestamptz not null default now()
);
create index if not exists events_time on public.events (created_at);
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant insert (visitor, path) on public.events to anon, authenticated;
grant select on public.events to authenticated;
drop policy if exists "record view" on public.events;
create policy "record view" on public.events for insert to anon, authenticated with check (true);
drop policy if exists "admin reads views" on public.events;
create policy "admin reads views" on public.events for select to authenticated using (public.is_admin());

-- Settings: rows whose key starts with "public_" are readable by the website
create table if not exists public.site_settings (key text primary key, value jsonb not null);
alter table public.site_settings enable row level security;
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
drop policy if exists "read settings" on public.site_settings;
create policy "read settings" on public.site_settings for select using (key like 'public\_%' or public.is_admin());
drop policy if exists "admin writes settings" on public.site_settings;
create policy "admin writes settings" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Private storage for the paid ebook files
insert into storage.buckets (id, name, public, file_size_limit) values ('ebooks', 'ebooks', false, 52428800) on conflict (id) do nothing;
drop policy if exists "admin manages ebooks" on storage.objects;
create policy "admin manages ebooks" on storage.objects for all to authenticated
  using (bucket_id = 'ebooks' and public.is_admin()) with check (bucket_id = 'ebooks' and public.is_admin());

-- Everything the dashboard shows for the last N days, compared with the N days before
create or replace function public.admin_stats(days int, tz text default 'America/Toronto') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone tz)::date;
  start_day date := today - (greatest(1, least(days, 366)) - 1);
  from_ts timestamptz := start_day::timestamp at time zone tz;
  prev_ts timestamptz := (start_day - (today - start_day + 1))::timestamp at time zone tz;
  result jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;

  with periods as (select 'current' as p, from_ts as a, now() as b union all select 'previous', prev_ts, from_ts),
  totals as (
    select p,
      (select coalesce(sum(total_cents), 0) from public.orders where status = 'paid' and paid_at >= a and paid_at < b) as sales,
      (select count(*) from public.orders where status = 'paid' and paid_at >= a and paid_at < b) as orders,
      (select count(distinct visitor) from public.events where created_at >= a and created_at < b) as visitors,
      (select count(*) from public.events where created_at >= a and created_at < b) as views,
      (select count(*) from public.orders where status = 'pending' and created_at >= a and created_at < b and created_at < now() - interval '1 hour') as abandoned
    from periods
  ),
  series as (
    select d::date as day,
      (select coalesce(sum(total_cents), 0) from public.orders where status = 'paid' and (paid_at at time zone tz)::date = d::date) as sales,
      (select count(*) from public.orders where status = 'paid' and (paid_at at time zone tz)::date = d::date) as orders,
      (select count(distinct visitor) from public.events where (created_at at time zone tz)::date = d::date) as visitors
    from generate_series(start_day, today, interval '1 day') d
  )
  select jsonb_build_object(
    'current', (select to_jsonb(t) from totals t where p = 'current'),
    'previous', (select to_jsonb(t) from totals t where p = 'previous'),
    'series', (select jsonb_agg(to_jsonb(s) order by day) from series s),
    'month_sales', (select coalesce(sum(total_cents), 0) from public.orders where status = 'paid' and paid_at >= date_trunc('month', today::timestamp) at time zone tz),
    'pages', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (
        select path, count(*) as views, count(distinct visitor) as visitors from public.events
        where created_at >= from_ts group by path order by 2 desc limit 20) x),
    'products', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (
        select i.name, count(*) as sold, sum(i.price_cents) as sales from public.order_items i
        join public.orders o on o.id = i.order_id where o.status = 'paid' and o.paid_at >= from_ts
        group by i.name order by 3 desc, 2 desc limit 100) x)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_stats(int, text) from public, anon;
grant execute on function public.admin_stats(int, text) to authenticated;
