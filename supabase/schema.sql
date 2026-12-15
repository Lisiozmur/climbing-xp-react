-- Uruchom w Supabase Dashboard -> SQL Editor (nowy projekt).
-- Dane każdej osoby są odizolowane przez Row Level Security.
create table if not exists public.climbs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nazwa text not null check (char_length(btrim(nazwa)) between 1 and 200),
  skala text not null check (skala in ('fr', 'kurtyka')),
  trudnosc text not null check (char_length(trudnosc) between 1 and 12),
  styl text not null check (styl in ('OS', 'F', 'RP', 'KK', 'TR')),
  xp numeric(10,2) not null check (xp >= 0),
  created_at timestamptz not null default now()
);

create index if not exists climbs_user_id_created_at_idx
  on public.climbs (user_id, created_at);

alter table public.climbs enable row level security;

revoke all on table public.climbs from anon;
grant select, insert, update, delete on table public.climbs to authenticated;

-- Idempotentne tworzenie polityk (bez wyłączania RLS).
drop policy if exists "Select own climbs" on public.climbs;
create policy "Select own climbs"
  on public.climbs for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Insert own climbs" on public.climbs;
create policy "Insert own climbs"
  on public.climbs for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Update own climbs" on public.climbs;
create policy "Update own climbs"
  on public.climbs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Delete own climbs" on public.climbs;
create policy "Delete own climbs"
  on public.climbs for delete to authenticated
  using ((select auth.uid()) = user_id);
