-- =====================================================================
-- MSGI One: complete schema (safe to re-run)
-- Tables: profiles, connections, posts, messages (bonus chat)
-- =====================================================================

-- ---------- 1. PROFILES ----------
create table if not exists public.profiles (
  id uuid primary key,
  full_name text not null default '',
  batch_year int check (batch_year between 1950 and 2100),
  department text,
  company text,
  job_role text,
  city text,
  country text,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  skills text[] not null default '{}',
  linkedin_url text,
  open_to_mentor boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_batch_idx on public.profiles (batch_year);
create index if not exists profiles_dept_idx on public.profiles (department);
create index if not exists profiles_country_idx on public.profiles (country);
create index if not exists profiles_city_idx on public.profiles (city);
create index if not exists profiles_skills_idx on public.profiles using gin (skills);

-- ---------- 2. CONNECTIONS ----------
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  check (requester_id <> receiver_id)
);

-- Only ONE connection row per pair of people, whichever direction it was sent
create unique index if not exists connections_pair_unique
  on public.connections (least(requester_id, receiver_id), greatest(requester_id, receiver_id));
create index if not exists connections_receiver_idx on public.connections (receiver_id);

-- ---------- 3. POSTS (community feed) ----------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  kind text not null default 'announcement' check (kind in ('announcement', 'event')),
  title text not null check (char_length(title) between 1 and 150),
  body text not null check (char_length(body) between 1 and 5000),
  event_date timestamptz,
  event_location text,
  created_at timestamptz not null default now()
);

create index if not exists posts_created_idx on public.posts (created_at desc);

-- ---------- 4. MESSAGES (bonus 1-to-1 chat) ----------
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  check (sender_id <> receiver_id)
);

create index if not exists messages_receiver_idx on public.messages (receiver_id, created_at);
create index if not exists messages_sender_idx on public.messages (sender_id, created_at);

-- =====================================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================================

-- Keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- SECURITY: a normal logged-in user can NEVER make themselves admin.
-- (In the SQL Editor auth.uid() is null, so YOU can still set it there.)
create or replace function public.protect_admin_flag()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null then
    if tg_op = 'INSERT' then
      new.is_admin := false;
    else
      new.is_admin := old.is_admin;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists profiles_protect_admin on public.profiles;
create trigger profiles_protect_admin
  before insert or update on public.profiles
  for each row execute function public.protect_admin_flag();

-- Helper used by security policies: is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- When someone signs up, automatically create their (empty) profile row
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
-- TABLE PERMISSIONS (who may even try)
-- =====================================================================
grant usage on schema public to anon, authenticated;

revoke all on public.profiles, public.connections, public.posts, public.messages from anon;
revoke update on public.connections from authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.connections to authenticated;
grant update (status) on public.connections to authenticated;   -- only the status column
grant select, insert, update, delete on public.posts to authenticated;
grant select, insert on public.messages to authenticated;

-- =====================================================================
-- ROW LEVEL SECURITY (who can see/change which rows)
-- =====================================================================
alter table public.profiles    enable row level security;
alter table public.connections enable row level security;
alter table public.posts       enable row level security;
alter table public.messages    enable row level security;

-- ----- profiles -----
drop policy if exists "profiles: logged-in users can view" on public.profiles;
create policy "profiles: logged-in users can view"
  on public.profiles for select to authenticated
  using (true);

drop policy if exists "profiles: insert own" on public.profiles;
create policy "profiles: insert own"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ----- connections -----
drop policy if exists "connections: view mine" on public.connections;
create policy "connections: view mine"
  on public.connections for select to authenticated
  using (auth.uid() in (requester_id, receiver_id));

drop policy if exists "connections: send request" on public.connections;
create policy "connections: send request"
  on public.connections for insert to authenticated
  with check (auth.uid() = requester_id and status = 'pending');

drop policy if exists "connections: receiver responds" on public.connections;
create policy "connections: receiver responds"
  on public.connections for update to authenticated
  using (auth.uid() = receiver_id)
  with check (auth.uid() = receiver_id);

drop policy if exists "connections: either side can delete" on public.connections;
create policy "connections: either side can delete"
  on public.connections for delete to authenticated
  using (auth.uid() in (requester_id, receiver_id));

-- ----- posts (everyone reads, ONLY admins write) -----
drop policy if exists "posts: logged-in users can view" on public.posts;
create policy "posts: logged-in users can view"
  on public.posts for select to authenticated
  using (true);

drop policy if exists "posts: admins insert" on public.posts;
create policy "posts: admins insert"
  on public.posts for insert to authenticated
  with check (public.is_admin() and author_id = auth.uid());

drop policy if exists "posts: admins update" on public.posts;
create policy "posts: admins update"
  on public.posts for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "posts: admins delete" on public.posts;
create policy "posts: admins delete"
  on public.posts for delete to authenticated
  using (public.is_admin());

-- ----- messages (only the two people, and only if connected) -----
drop policy if exists "messages: view mine" on public.messages;
create policy "messages: view mine"
  on public.messages for select to authenticated
  using (auth.uid() in (sender_id, receiver_id));

drop policy if exists "messages: send to connections" on public.messages;
create policy "messages: send to connections"
  on public.messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.connections c
      where c.status = 'accepted'
        and (
          (c.requester_id = messages.sender_id and c.receiver_id = messages.receiver_id)
          or
          (c.requester_id = messages.receiver_id and c.receiver_id = messages.sender_id)
        )
    )
  );

-- =====================================================================
-- REALTIME (for the chat bonus): broadcast new messages live
-- =====================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;