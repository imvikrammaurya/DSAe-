-- New features: recall deck (spaced repetition), interview timer best time,
-- pattern quiz scores and daily study minutes. Same safety rules as before:
-- RLS on, own rows only, no access for people who are not signed in.

alter table public.problem_progress
  add column if not exists best_seconds   integer  check (best_seconds between 0 and 86400),
  add column if not exists recall_due     date,
  add column if not exists recall_interval smallint not null default 0 check (recall_interval between 0 and 400),
  add column if not exists recall_reps    smallint not null default 0 check (recall_reps between 0 and 1000);

alter table public.topic_progress
  add column if not exists quiz_right integer not null default 0 check (quiz_right between 0 and 100000),
  add column if not exists quiz_wrong integer not null default 0 check (quiz_wrong between 0 and 100000);

create table if not exists public.study_log (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day        date not null,
  minutes    integer not null default 0 check (minutes between 0 and 1440),
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);
drop trigger if exists study_log_touch on public.study_log;
create trigger study_log_touch before update on public.study_log
  for each row execute function public.touch_updated_at();

alter table public.study_log enable row level security;
revoke all on public.study_log from anon;
grant select, insert, update, delete on public.study_log to authenticated;
drop policy if exists own_select on public.study_log;
drop policy if exists own_insert on public.study_log;
drop policy if exists own_update on public.study_log;
drop policy if exists own_delete on public.study_log;
create policy own_select on public.study_log for select to authenticated using ((select auth.uid()) = user_id);
create policy own_insert on public.study_log for insert to authenticated with check ((select auth.uid()) = user_id);
create policy own_update on public.study_log for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_delete on public.study_log for delete to authenticated using ((select auth.uid()) = user_id);
