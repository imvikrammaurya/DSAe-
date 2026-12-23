-- DSAe- progress tables.
-- Every table has Row Level Security (RLS) ON, so each signed-in person can
-- read and change ONLY their own rows. People who are not signed in (anon)
-- get no access at all.

-- 1) One row per problem you touched: solved / stuck, re-solve dates, notes, code.
create table if not exists public.problem_progress (
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  problem_num    integer not null check (problem_num between 1 and 5000),
  status         text not null default 'todo' check (status in ('todo','solved','stuck')),
  topic_num      integer check (topic_num between 1 and 100),
  difficulty     text check (difficulty in ('E','M','H')),
  first_solved_at timestamptz,
  last_solved_at  timestamptz,
  solve_count    integer not null default 0 check (solve_count between 0 and 1000),
  stuck_on       date,
  resolve_done   smallint not null default 0 check (resolve_done between 0 and 3),
  trick          text check (char_length(trick) <= 2000),
  notes          text check (char_length(notes) <= 10000),
  code           text check (char_length(code) <= 50000),
  updated_at     timestamptz not null default now(),
  primary key (user_id, problem_num)
);

-- 2) One row per topic: done or not, your own notes.
create table if not exists public.topic_progress (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  topic_num  integer not null check (topic_num between 1 and 100),
  done       boolean not null default false,
  done_at    timestamptz,
  notes      text check (char_length(notes) <= 10000),
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_num)
);

-- 3) Mistake journal: one line every time you get a problem wrong.
create table if not exists public.mistakes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  made_on     date not null default current_date,
  problem_num integer check (problem_num between 1 and 5000),
  topic       text check (char_length(topic) <= 200),
  tripped     text check (char_length(tripped) <= 2000),
  trick       text check (char_length(trick) <= 2000),
  created_at  timestamptz not null default now()
);
create index if not exists mistakes_user_idx on public.mistakes (user_id, made_on desc);

-- 4) Activity log: what you did and when (feeds the progress report and streak).
create table if not exists public.activity (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  problem_num integer check (problem_num between 1 and 5000),
  topic_num   integer check (topic_num between 1 and 100),
  action      text not null check (action in ('solved','stuck','resolved','topic_done','unsolved')),
  at          timestamptz not null default now()
);
create index if not exists activity_user_idx on public.activity (user_id, at desc);

-- Keep updated_at fresh.
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists problem_progress_touch on public.problem_progress;
create trigger problem_progress_touch before update on public.problem_progress
  for each row execute function public.touch_updated_at();
drop trigger if exists topic_progress_touch on public.topic_progress;
create trigger topic_progress_touch before update on public.topic_progress
  for each row execute function public.touch_updated_at();

-- Turn on RLS everywhere.
alter table public.problem_progress enable row level security;
alter table public.topic_progress   enable row level security;
alter table public.mistakes         enable row level security;
alter table public.activity         enable row level security;

-- Not-signed-in visitors get nothing.
revoke all on public.problem_progress, public.topic_progress, public.mistakes, public.activity from anon;
grant select, insert, update, delete on public.problem_progress, public.topic_progress, public.mistakes, public.activity to authenticated;

-- "Only my own rows" policies.
do $$
declare t text;
begin
  foreach t in array array['problem_progress','topic_progress','mistakes','activity'] loop
    execute format('drop policy if exists own_select on public.%I', t);
    execute format('drop policy if exists own_insert on public.%I', t);
    execute format('drop policy if exists own_update on public.%I', t);
    execute format('drop policy if exists own_delete on public.%I', t);
    execute format('create policy own_select on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy own_insert on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy own_update on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy own_delete on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t);
  end loop;
end $$;
