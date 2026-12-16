-- Enquiries, team and ad spend (agent3): indexes for the enquiry filters and spam check, automatic status and
-- assignment history on leads, team safeguards, and staff "last seen". Safe to run more than once.

-- ------------------------------------------------------------------ leads ----
create index if not exists leads_form_idx on public.leads (form);
create index if not exists leads_department_idx on public.leads (department);
create index if not exists leads_assigned_idx on public.leads (assigned_to);
create index if not exists leads_session_created_idx on public.leads (session_id, created_at desc);
create index if not exists leads_phone_created_idx on public.leads (phone, created_at desc);

-- Every status or assignment change is dated and written to the lead's timeline, by whoever made it (the staff
-- member's session; null when the server changed it). The admin's own actions then don't have to remember to.
create or replace function public.leads_track_changes() returns trigger
language plpgsql security definer set search_path = public as $$
declare who uuid := auth.uid();
begin
  if new.status is distinct from old.status then
    new.status_changed_at := now();
    insert into public.lead_activity (lead_id, actor, kind, from_status, to_status)
    values (new.id, who, 'status', old.status, new.status);
  end if;
  if new.assigned_to is distinct from old.assigned_to then
    insert into public.lead_activity (lead_id, actor, kind, body)
    values (
      new.id, who, 'assign',
      coalesce((select coalesce(full_name, email) from public.profiles where id = new.assigned_to), 'Unassigned')
    );
  end if;
  return new;
end $$;

drop trigger if exists leads_track on public.leads;
create trigger leads_track before update on public.leads for each row execute function public.leads_track_changes();

-- ------------------------------------------------------------------ team ----
-- There is always at least one active admin: the last one can't be demoted, deactivated or removed.
create or replace function public.profiles_keep_an_admin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.role = 'admin' and old.active
     and (tg_op = 'DELETE' or new.role <> 'admin' or not new.active)
     and not exists (select 1 from public.profiles where id <> old.id and role = 'admin' and active) then
    raise exception 'The last active admin can''t be removed, deactivated or given another role.'
      using errcode = 'check_violation';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

drop trigger if exists profiles_keep_admin on public.profiles;
create trigger profiles_keep_admin before update or delete on public.profiles
  for each row execute function public.profiles_keep_an_admin();

-- "Last seen" for the team list: staff record their own visit (at most every 5 minutes, so it costs nothing).
create or replace function public.touch_last_seen() returns void
language sql security definer set search_path = public as $$
  update public.profiles set last_seen_at = now()
  where id = auth.uid() and active and (last_seen_at is null or last_seen_at < now() - interval '5 minutes')
$$;
revoke all on function public.touch_last_seen() from public, anon;
grant execute on function public.touch_last_seen() to authenticated;

-- ------------------------------------------------------------- ad spend ----
create index if not exists ad_spend_period_idx on public.ad_spend (period_start, period_end);
