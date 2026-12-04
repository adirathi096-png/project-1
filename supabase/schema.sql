-- ============================================================================
-- DukaanOS AI - Complete Supabase SQL Schema (Store + Login + Profiles)
-- Run this entire script once in: Supabase Dashboard -> SQL Editor -> Run
-- After running, all tables will appear in Supabase -> Table Editor.
-- ============================================================================

-- 1. USER PROFILES TABLE (Stores user account & shop details linked to Auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default '',
  shop_name text not null default '',
  phone text not null default '',
  role text not null default 'Owner',
  avatar_initials text not null default 'SO',
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Automatically create a profile row whenever a user signs up in Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_shop_name text;
  v_initials text;
begin
  v_full_name := coalesce(new.raw_user_meta_data->>'full_name', '');
  v_shop_name := coalesce(new.raw_user_meta_data->>'shop_name', '');
  v_initials := upper(left(coalesce(nullif(v_full_name, ''), new.email, 'SO'), 2));

  insert into public.profiles (id, email, full_name, shop_name, avatar_initials, created_at, updated_at)
  values (new.id, coalesce(new.email, ''), v_full_name, v_shop_name, v_initials, now(), now())
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
        shop_name = coalesce(nullif(excluded.shop_name, ''), public.profiles.shop_name),
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. LOGIN & AUTH ACTIVITY LOGS TABLE (Tracks logins, signups, logouts, resets)
create table if not exists public.login_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  event_type text not null check (event_type in ('login', 'signup', 'logout', 'password_reset')),
  user_agent text not null default '',
  created_at timestamptz not null default now()
);

alter table public.login_logs enable row level security;

drop policy if exists "Anyone can insert login log" on public.login_logs;
create policy "Anyone can insert login log"
  on public.login_logs
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Users can view own login logs" on public.login_logs;
create policy "Users can view own login logs"
  on public.login_logs
  for select
  to authenticated
  using (auth.uid() = user_id);

-- 3. DUKAAN STORES TABLE (Stores products, sales, invoices, customers, expenses, AI state)
create table if not exists public.dukaan_stores (
  id text primary key,
  owner_id uuid references auth.users(id) on delete set null,
  shop_name text not null default '',
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe migrations if dukaan_stores already existed with fewer columns
alter table public.dukaan_stores add column if not exists owner_id uuid references auth.users(id) on delete set null;
alter table public.dukaan_stores add column if not exists shop_name text not null default '';
alter table public.dukaan_stores add column if not exists created_at timestamptz not null default now();

alter table public.dukaan_stores enable row level security;

drop policy if exists "Allow anon read write dukaan_stores" on public.dukaan_stores;
drop policy if exists "Allow store access for owner or default store" on public.dukaan_stores;
create policy "Allow store access for owner or default store"
  on public.dukaan_stores
  for all
  to anon, authenticated
  using (id = 'default-store' or auth.uid()::text = id or auth.uid() = owner_id)
  with check (id = 'default-store' or auth.uid()::text = id or auth.uid() = owner_id);
