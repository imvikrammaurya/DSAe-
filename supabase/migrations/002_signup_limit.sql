-- Sign-up limit: at most N accounts in total (starts at 10).
-- The check runs INSIDE the database, so nobody can get around it by
-- calling the API directly with curl or Postman.
-- To change the limit later, run in the Supabase SQL editor:
--   update private.app_settings set max_users = 15 where id = 1;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.app_settings (
  id        smallint primary key default 1 check (id = 1),
  max_users integer not null default 10 check (max_users between 0 and 100000)
);
insert into private.app_settings (id, max_users) values (1, 10)
  on conflict (id) do nothing;

-- Runs before every new account is saved. Locks the settings row so two
-- sign-ups at the same moment cannot both slip past the limit.
create or replace function private.enforce_user_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  lim integer;
  cnt integer;
begin
  select max_users into lim from private.app_settings where id = 1 for update;
  select count(*) into cnt from auth.users;
  if cnt >= coalesce(lim, 10) then
    raise exception 'Sign-ups are closed: the account limit has been reached.'
      using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function private.enforce_user_limit() from public, anon, authenticated;

drop trigger if exists enforce_user_limit on auth.users;
create trigger enforce_user_limit before insert on auth.users
  for each row execute function private.enforce_user_limit();

-- Lets the sign-up page show "sign-ups closed". Returns only true/false,
-- never any user data.
create or replace function public.signups_open() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select count(*) from auth.users) <
         coalesce((select max_users from private.app_settings where id = 1), 10);
$$;
revoke all on function public.signups_open() from public;
grant execute on function public.signups_open() to anon, authenticated;
