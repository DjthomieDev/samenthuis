-- SamenThuis database schema
-- Safe to run more than once: policies and realtime publication entries are recreated idempotently.

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique default substr(md5(random()::text), 1, 8),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.household_members (
  household_id uuid references public.households(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  display_name text,
  joined_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

create table if not exists public.groceries (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chores (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  assignee text,
  done boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  body text not null default '',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_household_member(household uuid)
returns boolean language sql security definer set search_path = public as $$
  select exists (
    select 1 from public.household_members
    where household_id = household and user_id = auth.uid()
  );
$$;

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.groceries enable row level security;
alter table public.chores enable row level security;
alter table public.notes enable row level security;

-- Drop policies first so this script can be safely re-run after partial execution.
drop policy if exists "Members can read households" on public.households;
drop policy if exists "Authenticated users can create households" on public.households;
drop policy if exists "Owners can update households" on public.households;
drop policy if exists "Members read membership" on public.household_members;
drop policy if exists "Users add themselves to households" on public.household_members;
drop policy if exists "Members leave households" on public.household_members;
drop policy if exists "Members read groceries" on public.groceries;
drop policy if exists "Members write groceries" on public.groceries;
drop policy if exists "Members read chores" on public.chores;
drop policy if exists "Members write chores" on public.chores;
drop policy if exists "Members read notes" on public.notes;
drop policy if exists "Members write notes" on public.notes;

create policy "Members can read households" on public.households
for select using (public.is_household_member(id));

create policy "Authenticated users can create households" on public.households
for insert with check (auth.uid() is not null);

create policy "Owners can update households" on public.households
for update using (exists (
  select 1 from public.household_members
  where household_id = id and user_id = auth.uid() and role = 'owner'
));

create policy "Members read membership" on public.household_members
for select using (public.is_household_member(household_id));

create policy "Users add themselves to households" on public.household_members
for insert with check (user_id = auth.uid());

create policy "Members leave households" on public.household_members
for delete using (user_id = auth.uid());

create policy "Members read groceries" on public.groceries
for select using (public.is_household_member(household_id));
create policy "Members write groceries" on public.groceries
for all using (public.is_household_member(household_id))
with check (public.is_household_member(household_id));

create policy "Members read chores" on public.chores
for select using (public.is_household_member(household_id));
create policy "Members write chores" on public.chores
for all using (public.is_household_member(household_id))
with check (public.is_household_member(household_id));

create policy "Members read notes" on public.notes
for select using (public.is_household_member(household_id));
create policy "Members write notes" on public.notes
for all using (public.is_household_member(household_id))
with check (public.is_household_member(household_id));

create or replace function public.create_household(household_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  insert into public.households(name, created_by)
  values (household_name, auth.uid()) returning id into new_id;
  insert into public.household_members(household_id, user_id, role)
  values (new_id, auth.uid(), 'owner');
  return new_id;
end;
$$;

create or replace function public.join_household(code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  target_id uuid;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  select id into target_id from public.households where lower(invite_code) = lower(trim(code));
  if target_id is null then raise exception 'Ongeldige uitnodigingscode'; end if;
  insert into public.household_members(household_id, user_id, role)
  values (target_id, auth.uid(), 'member')
  on conflict (household_id, user_id) do nothing;
  return target_id;
end;
$$;

-- Add tables to Realtime only if they are not already published.
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'groceries') then
    alter publication supabase_realtime add table public.groceries;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chores') then
    alter publication supabase_realtime add table public.chores;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notes') then
    alter publication supabase_realtime add table public.notes;
  end if;
end
$$;
