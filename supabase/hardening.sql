-- Hardening after the 2026-11-30 pentest. Run once in the SQL editor; safe to re-run.
-- Visitors are told apart by a salted SHA-256 of the IP that Cloudflare puts in cf-connecting-ip
-- (a client cannot spoof that header; X-Forwarded-For can be spoofed and is not used).
-- The raw IP is never stored, and the salt lives in a schema the API does not expose.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.salt (v text not null);
insert into private.salt (v) select encode(extensions.gen_random_bytes(32), 'hex') where not exists (select 1 from private.salt);

create or replace function private.visitor() returns text
language sql stable security definer set search_path = '' as $$
  select encode(extensions.digest(
    coalesce(current_setting('request.headers', true)::json ->> 'cf-connecting-ip', 'unknown') || (select v from private.salt limit 1),
    'sha256'), 'hex')
$$;

-- 1. Per-visitor limits on the contact form and guestbook (plus a higher shared ceiling)
alter table public.messages add column if not exists src text;
alter table public.signals add column if not exists src text;
create or replace function public.throttle() returns trigger
language plpgsql security definer set search_path = '' as $$
declare me text := private.visitor(); mine int; everyone int;
begin
  new.src := me;
  execute format('select count(*) filter (where src = $1), count(*) from public.%I where created_at > now() - interval ''1 hour''', tg_table_name)
    into mine, everyone using me;
  if mine >= 3 or everyone >= 60 then raise exception 'too many submissions, try again later'; end if;
  return new;
end $$;
revoke all on function public.throttle() from public, anon, authenticated;

-- 2. Stricter email shape: no ?, &, quotes or spaces, so a Reply link can't carry injected fields
alter table public.messages drop constraint if exists messages_email_check;
alter table public.messages add constraint messages_email_check
  check (char_length(email) <= 200 and email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$');

-- 3. View counter: only real page shapes; one count per visitor per page per 6 hours;
--    each visitor may add at most 5 new paths a day, so one attacker can't fill the table.
alter table public.views drop constraint if exists views_path_check;
alter table public.views add constraint views_path_check check (path ~ '^/(work|launches|beyond|writing)/[a-z0-9-]{1,80}$');
create table if not exists private.view_hits (src text not null, path text not null, at timestamptz not null default now(), created boolean not null default false);
create index if not exists view_hits_src_at on private.view_hits (src, at);

create or replace function public.hit(p text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare me text := private.visitor(); total bigint; is_new boolean;
begin
  if p !~ '^/(work|launches|beyond|writing)/[a-z0-9-]{1,80}$' then return 0; end if;
  delete from private.view_hits where at < now() - interval '1 day';
  select n into total from public.views where path = p;
  if exists (select 1 from private.view_hits where src = me and path = p and at > now() - interval '6 hours') then
    return coalesce(total, 0);  -- already counted for this visitor
  end if;
  is_new := total is null;
  if is_new and ((select count(*) from private.view_hits where src = me and created) >= 5
                 or (select count(*) from public.views) >= 1000) then
    return 0;
  end if;
  insert into public.views (path, n) values (p, 1)
  on conflict (path) do update set n = public.views.n + 1
  returning n into total;
  insert into private.view_hits (src, path, created) values (me, p, is_new);
  return total;
end $$;
revoke all on function public.hit(text) from public;
grant execute on function public.hit(text) to anon, authenticated;

-- the owner can remove junk view rows from the dashboard
drop policy if exists "owner deletes views" on public.views;
create policy "owner deletes views" on public.views for delete to authenticated using (public.is_owner());
grant delete on public.views to authenticated;
