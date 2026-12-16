-- Staff can change their own display name (and nothing else on their profile).
create or replace function public.set_my_name(new_name text) returns void
language sql security definer set search_path = public as $$
  update public.profiles set full_name = nullif(left(trim(new_name), 80), '') where id = auth.uid() and active
$$;
revoke all on function public.set_my_name(text) from public, anon;
grant execute on function public.set_my_name(text) to authenticated;
