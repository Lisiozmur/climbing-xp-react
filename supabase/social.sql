-- Climbing XP: obserwowanie znajomych. URUCHOM DODATKOWO, po schema.sql.
-- Nie usuwa tabeli climbs ani wcześniej zapisanych przejść.
-- Uruchom w Supabase SQL Editor jako właściciel projektu.

-- Nazwy użytkowników (nie publikujemy adresów e-mail ani prywatnych przejść).
-- Konto dostaje profil dopiero, gdy użytkownik wybierze nazwę w aplikacji.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  share_progress boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists profiles_username_idx on public.profiles (username);
alter table public.profiles enable row level security;

revoke all on table public.profiles from public, anon, authenticated;
grant select, insert on table public.profiles to authenticated;
grant update (username, share_progress) on table public.profiles to authenticated;

-- Można wyszukiwać tylko nazwy i ustawienie udostępniania, bez danych auth.users.
drop policy if exists "Read user profiles" on public.profiles;
create policy "Read user profiles" on public.profiles
  for select to authenticated using (true);

drop policy if exists "Create own profile" on public.profiles;
create policy "Create own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));

drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Obserwowanie jest jednostronne i nie wymaga akceptacji.
create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  constraint cannot_follow_self check (follower_id <> following_id)
);
create index if not exists follows_following_idx on public.follows (following_id);
alter table public.follows enable row level security;

revoke all on table public.follows from public, anon, authenticated;
grant select, insert, delete on table public.follows to authenticated;

drop policy if exists "List own follows" on public.follows;
create policy "List own follows" on public.follows
  for select to authenticated using (follower_id = (select auth.uid()));

drop policy if exists "Follow from own account" on public.follows;
create policy "Follow from own account" on public.follows
  for insert to authenticated with check (follower_id = (select auth.uid()));

drop policy if exists "Unfollow from own account" on public.follows;
create policy "Unfollow from own account" on public.follows
  for delete to authenticated using (follower_id = (select auth.uid()));

-- Właściciel nie udostępnia wierszy w climbs: RLS pozostaje prywatne.
-- Funkcja pokazuje zalogowanemu WYŁĄCZNIE osoby, które sam obserwuje,
-- i WYŁĄCZNIE statystyki i 3 ostatnie drogi tych, którzy świadomie włączyli share_progress.
create or replace function public.get_following_progress()
returns table (
  following_id uuid,
  username text,
  share_progress boolean,
  total_xp numeric,
  routes integer,
  recent_climbs jsonb
)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.username, p.share_progress,
         case when p.share_progress then coalesce(stats.total_xp, 0) else null end,
         case when p.share_progress then coalesce(stats.routes, 0) else null end,
         case when p.share_progress then coalesce(recent.items, '[]'::jsonb) else '[]'::jsonb end
    from public.follows f
    join public.profiles p on p.id = f.following_id
    left join lateral (
      select coalesce(sum(c.xp), 0)::numeric(12,2) as total_xp,
             count(*)::integer as routes
      from public.climbs c
      where c.user_id = p.id and p.share_progress
    ) stats on true
    left join lateral (
      select jsonb_agg(
        jsonb_build_object(
          'nazwa', x.nazwa,
          'trudnosc', x.trudnosc,
          'styl', x.styl,
          'xp', x.xp,
          'created_at', x.created_at
        ) order by x.created_at desc, x.id desc
      ) as items
      from (
        select c.id, c.nazwa, c.trudnosc, c.styl, c.xp, c.created_at
        from public.climbs c
        where c.user_id = p.id and p.share_progress
        order by c.created_at desc, c.id desc
        limit 3
      ) x
    ) recent on true
   where f.follower_id = (select auth.uid())
   order by p.username;
$$;

revoke all on function public.get_following_progress() from public, anon;
grant execute on function public.get_following_progress() to authenticated;
