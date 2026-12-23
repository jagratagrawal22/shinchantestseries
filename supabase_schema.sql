-- =====================================================================
-- SHINCHAN TEST SERIES — SUPABASE SCHEMA (Free Tier Ready)
-- Supabase Dashboard -> SQL Editor -> Paste & Run ONCE
-- =====================================================================

-- 1. User Profiles & Ad-Free VIP Access
create table if not exists public.sts_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  vip_until timestamptz,
  is_vip_lifetime boolean not null default false,
  note text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Global Site Config (ads toggle, vplink URL, default pinned folder, banner)
create table if not exists public.sts_site_config (
  id int primary key check (id = 1),
  ads_enabled boolean not null default true,
  shop_url text not null default 'https://vplink.in/RrkE',
  default_pinned_folder text not null default 'all-ssc-exams-subject-chapterwise-pyqs',
  announcement text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.sts_site_config (id, ads_enabled, shop_url, default_pinned_folder, announcement)
values (1, true, 'https://vplink.in/RrkE', 'all-ssc-exams-subject-chapterwise-pyqs', '')
on conflict (id) do nothing;

-- 3. Live Quiz Edits (overrides per set_key = "folderId:ti:si")
create table if not exists public.sts_quiz_edits (
  set_key text primary key,
  data jsonb not null default '{"mods":{},"dels":[],"adds":[]}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Helper: check if current logged-in user is admin
create or replace function public.sts_is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.sts_profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-create profile row when a new user signs up
create or replace function public.sts_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.sts_profiles (id, email, role)
  values (new.id, lower(new.email), 'user')
  on conflict (id) do update set email = lower(excluded.email);
  return new;
end;
$$;

drop trigger if exists on_sts_auth_user_created on auth.users;
create trigger on_sts_auth_user_created
  after insert on auth.users
  for each row execute function public.sts_handle_new_user();

-- Enable Row Level Security (RLS)
alter table public.sts_profiles enable row level security;
alter table public.sts_site_config enable row level security;
alter table public.sts_quiz_edits enable row level security;

-- Policies for sts_profiles
drop policy if exists "sts_profiles_read_own_or_admin" on public.sts_profiles;
create policy "sts_profiles_read_own_or_admin"
  on public.sts_profiles for select
  using (auth.uid() = id or public.sts_is_admin());

drop policy if exists "sts_profiles_admin_update" on public.sts_profiles;
create policy "sts_profiles_admin_update"
  on public.sts_profiles for update
  using (public.sts_is_admin())
  with check (public.sts_is_admin());

drop policy if exists "sts_profiles_admin_insert" on public.sts_profiles;
create policy "sts_profiles_admin_insert"
  on public.sts_profiles for insert
  with check (public.sts_is_admin());

-- Policies for sts_site_config (public read, admin write)
drop policy if exists "sts_config_public_read" on public.sts_site_config;
create policy "sts_config_public_read"
  on public.sts_site_config for select
  using (true);

drop policy if exists "sts_config_admin_write" on public.sts_site_config;
create policy "sts_config_admin_write"
  on public.sts_site_config for all
  using (public.sts_is_admin())
  with check (public.sts_is_admin());

-- Policies for sts_quiz_edits (public read, admin write)
drop policy if exists "sts_edits_public_read" on public.sts_quiz_edits;
create policy "sts_edits_public_read"
  on public.sts_quiz_edits for select
  using (true);

drop policy if exists "sts_edits_admin_write" on public.sts_quiz_edits;
create policy "sts_edits_admin_write"
  on public.sts_quiz_edits for all
  using (public.sts_is_admin())
  with check (public.sts_is_admin());

-- Admin RPC: grant or revoke VIP by email (only callable by admin!)
create or replace function public.sts_admin_set_vip(
  target_email text,
  days_count int,
  make_lifetime boolean default false,
  note_txt text default ''
)
returns public.sts_profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  res public.sts_profiles;
begin
  if not public.sts_is_admin() then
    raise exception 'Admin access required';
  end if;

  update public.sts_profiles
  set
    is_vip_lifetime = coalesce(make_lifetime, false),
    vip_until = case
      when make_lifetime then null
      when days_count <= 0 then null
      else greatest(coalesce(vip_until, now()), now()) + make_interval(days => days_count)
    end,
    note = case when coalesce(note_txt, '') <> '' then note_txt else note end,
    updated_at = now()
  where lower(email) = lower(trim(target_email))
  returning * into res;

  if not found then
    raise exception 'User not found with email: %. Pehle user ko website par Sign Up karwayein.', target_email;
  end if;
  return res;
end;
$$;

-- =====================================================================
-- IMPORTANT: MAKE YOURSELF ADMIN!
-- 1) Website par apni Email se Sign Up / Account banayein.
-- 2) Neeche wali line me apni email daal kar SQL Editor me Run karein:
--
--   update public.sts_profiles set role = 'admin' where lower(email) = 'apni-email@gmail.com';
--
-- =====================================================================
