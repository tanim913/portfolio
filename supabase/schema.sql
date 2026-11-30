-- Portfolio database (Supabase, free plan). Run once in the SQL editor; safe to re-run.
-- The site talks to it only with the publishable (anon) key, so every rule lives here, in RLS.
-- The owner reads messages, approves signals and edits site_content in the Supabase table editor.

-- Contact form: anyone can send, nobody but the owner can read.
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  body text not null check (char_length(body) between 10 and 4000)
);
alter table public.messages enable row level security;
drop policy if exists "anyone can send" on public.messages;
create policy "anyone can send" on public.messages for insert to anon with check (true);

-- Guestbook ("signals"): anyone can leave one; it shows only after the owner ticks approved.
create table if not exists public.signals (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 60),
  body text not null check (char_length(body) between 2 and 280),
  approved boolean not null default false
);
alter table public.signals enable row level security;
drop policy if exists "anyone can sign" on public.signals;
create policy "anyone can sign" on public.signals for insert to anon with check (approved = false);
drop policy if exists "approved are public" on public.signals;
create policy "approved are public" on public.signals for select to anon using (approved);

-- Spam brake: at most 20 new rows an hour per table, whoever sends them.
create or replace function public.throttle() returns trigger
language plpgsql security definer set search_path = '' as $$
declare recent int;
begin
  execute format('select count(*) from public.%I where created_at > now() - interval ''1 hour''', tg_table_name) into recent;
  if recent >= 20 then raise exception 'too many submissions, try again later'; end if;
  return new;
end $$;
drop trigger if exists throttle on public.messages;
create trigger throttle before insert on public.messages for each row execute function public.throttle();
drop trigger if exists throttle on public.signals;
create trigger throttle before insert on public.signals for each row execute function public.throttle();

-- View counter: readable by all, written only through hit().
create table if not exists public.views (
  path text primary key check (path ~ '^/[a-z0-9/-]{0,120}$'),
  n bigint not null default 0
);
alter table public.views enable row level security;
drop policy if exists "counts are public" on public.views;
create policy "counts are public" on public.views for select to anon using (true);

create or replace function public.hit(p text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare total bigint;
begin
  -- cap the number of distinct paths so nobody can fill the table with made-up ones
  if not exists (select 1 from public.views where path = p) and (select count(*) from public.views) >= 300 then
    return 0;
  end if;
  insert into public.views (path, n) values (p, 1)
  on conflict (path) do update set n = public.views.n + 1
  returning n into total;
  return total;
end $$;
revoke all on function public.hit(text) from public;
grant execute on function public.hit(text) to anon;
revoke all on function public.throttle() from public, anon, authenticated;

-- Owner-edited text shown on the site (e.g. the "now" line). Public read, edits only in the dashboard.
create table if not exists public.site_content (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "public read" on public.site_content;
create policy "public read" on public.site_content for select to anon using (true);
insert into public.site_content (key, value)
values ('now', 'Teaching the Odoo 19 developer course at Ntech Academy, and building client systems on Odoo 20.')
on conflict (key) do nothing;

-- New projects give anon no table rights by default, so grant only what the site needs.
-- Column-level inserts: a visitor cannot even send "approved" or "id".
grant insert (name, email, body) on public.messages to anon;
grant insert (name, body) on public.signals to anon;
grant select (id, created_at, name, body, approved) on public.signals to anon;
grant select on public.views, public.site_content to anon;
