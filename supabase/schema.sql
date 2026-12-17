-- SipLog 2027: paste into Supabase → SQL Editor → Run.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null default 'Sipper',
  status text not null default 'Slow morning sip',
  favorite text not null default 'Iced Matcha Latte',
  bio text not null default '',
  avatar text not null default 'cuppy',
  seen_achievement_ids text[] not null default '{}'
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_limit integer not null default 400 check (daily_limit between 1 and 5000),
  currency text not null default '₱',
  default_category text not null default 'coffee' check (default_category in ('coffee','matcha')),
  theme_base text not null default 'oat' check (theme_base in ('oat','espresso','matcha')),
  theme_accent text not null default 'classic'
    check (theme_accent in ('classic','honey','terracotta','strawberry-matcha','lavender-oat'))
);

create table if not exists public.drink_entries (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null,
  entry_date date not null,
  category text not null check (category in ('coffee','matcha')),
  drink_type text not null,
  temperature text not null check (temperature in ('iced','hot')),
  size text not null check (size in ('small','medium','large')),
  "time" text not null default '12:00',
  caffeine_mg integer not null default 0 check (caffeine_mg >= 0),
  sugar_g integer not null default 0 check (sugar_g >= 0),
  price numeric(10,2) not null default 0 check (price >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists drink_entries_user_date_idx on public.drink_entries (user_id, entry_date);

-- Row Level Security: every row belongs to auth.uid()
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.drink_entries enable row level security;

create policy "profiles_select" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "profiles_insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles_delete" on public.profiles for delete to authenticated using (auth.uid() = id);

create policy "settings_select" on public.user_settings for select to authenticated using (auth.uid() = user_id);
create policy "settings_insert" on public.user_settings for insert to authenticated with check (auth.uid() = user_id);
create policy "settings_update" on public.user_settings for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "settings_delete" on public.user_settings for delete to authenticated using (auth.uid() = user_id);

create policy "entries_select" on public.drink_entries for select to authenticated using (auth.uid() = user_id);
create policy "entries_insert" on public.drink_entries for insert to authenticated with check (auth.uid() = user_id);
create policy "entries_update" on public.drink_entries for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "entries_delete" on public.drink_entries for delete to authenticated using (auth.uid() = user_id);

-- Signup trigger: seeds profile + settings (the client also upserts as a fallback)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (new.id, left(coalesce(nullif(trim(new.raw_user_meta_data->>'username'), ''), 'Sipper'), 20))
  on conflict (id) do nothing;
  insert into public.user_settings (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();