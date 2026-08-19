-- ============================================================
-- FIX: auto-create a profiles row for every new auth user,
-- regardless of signup method (email/password OR Google OAuth).
-- Run this once in Supabase SQL Editor.
-- ============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    new.email,
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- BACKFILL: create profiles for any existing users who are
-- missing one (this is what's blocking your upload right now).
-- ------------------------------------------------------------

insert into public.profiles (id, full_name, email, role)
select u.id, coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', ''), u.email, 'student'
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null;
