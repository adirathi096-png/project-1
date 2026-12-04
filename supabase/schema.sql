-- Run this SQL once in your Supabase Dashboard -> SQL Editor

create table if not exists public.dukaan_stores (
  id text primary key,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.dukaan_stores enable row level security;

-- Prototype / single-store policy using public anon key.
-- For multi-user production, restrict using auth.uid() = user_id.
drop policy if exists "Allow anon read write dukaan_stores" on public.dukaan_stores;
create policy "Allow anon read write dukaan_stores"
  on public.dukaan_stores
  for all
  to anon, authenticated
  using (true)
  with check (true);
