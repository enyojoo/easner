-- Website admin sign-in is the email code plus team membership.
-- MFA is no longer required, so an aal1 session can read and write.
-- Safe to run more than once.

create or replace function public.has_admin_role(variadic roles public.admin_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_members m
    where m.user_id = auth.uid() and m.role = any (roles)
  )
$$;
