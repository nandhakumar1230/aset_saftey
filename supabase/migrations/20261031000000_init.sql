-- ASET College admin: core schema (staff, leads, analytics, blog, media, ad spend, audit), row-level security
-- and storage buckets. Everything the public site writes (analytics events, form submissions) goes through the
-- server with the secret key; staff read and edit through their own session, so these policies apply to them.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- staff ----
create type public.staff_role as enum ('admin', 'editor', 'counsellor');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role public.staff_role not null default 'counsellor',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);

-- The signed-in user's role, if they are active staff (security definer: reads profiles past its own RLS).
create or replace function public.staff_role() returns public.staff_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and active
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and active)
$$;

create or replace function public.has_role(variadic roles public.staff_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.staff_role() = any (roles), false)
$$;

-- New auth users get a profile. The role comes from app_metadata, which only the server (secret key) can set
-- when it invites someone; a user created any other way gets no role and starts inactive (public sign-up is off).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text := new.raw_app_meta_data ->> 'role';
begin
  insert into public.profiles (id, email, full_name, role, active)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(r::public.staff_role, 'counsellor'),
    r is not null
  )
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------- analytics ----
-- First-party analytics. A visitor is a browser (an anonymous id in a first-party cookie); a session is a visit
-- (ends after 30 minutes without activity). No IP addresses are stored; location comes from Vercel's geo headers.
create table public.visitors (
  id uuid primary key,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  first_channel text,
  first_source text,
  sessions integer not null default 0
);

create table public.sessions (
  id uuid primary key,
  visitor_id uuid not null references public.visitors (id) on delete cascade,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  is_new_visitor boolean not null default false,
  landing_page text,
  exit_page text,
  referrer text,
  referrer_host text,
  channel text not null default 'Direct',   -- Organic Search, Paid Search, Social, Paid Social, Direct, Referral, Email, Other
  source text,                              -- google, facebook, instagram, (direct), example.com …
  medium text,
  campaign text,
  term text,
  content text,
  device text,                              -- Mobile, Tablet, Desktop
  browser text,
  os text,
  country text,
  region text,
  city text,
  pageviews integer not null default 0,
  engaged_ms bigint not null default 0
);
create index sessions_started_at_idx on public.sessions (started_at);
create index sessions_visitor_idx on public.sessions (visitor_id);

-- Every tracked action: page views, call-to-action clicks, brochure downloads, form submissions.
create table public.events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  visitor_id uuid,
  session_id uuid references public.sessions (id) on delete cascade,
  type text not null,         -- pageview | click | download | form_submit
  name text,                  -- click: enquire | phone | whatsapp | email | apply; download: brochure; form: form name
  path text,
  department text,            -- course department the page or action belongs to (aviation, logistics, …)
  label text,
  meta jsonb not null default '{}'::jsonb
);
create index events_at_idx on public.events (at);
create index events_type_at_idx on public.events (type, at);
create index events_session_idx on public.events (session_id);

-- ------------------------------------------------------------------ leads ----
create type public.lead_status as enum ('new', 'contacted', 'qualified', 'admitted', 'not_interested', 'spam');

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  form text not null,          -- counselling | apply | registration | alumni | contact
  name text,
  email text,
  phone text,
  course text,
  department text,
  campus text,
  message text,
  data jsonb not null default '{}'::jsonb,     -- every submitted field, as sent
  files jsonb not null default '[]'::jsonb,    -- [{ name, path, size, type }] in the private "submissions" bucket
  status public.lead_status not null default 'new',
  status_changed_at timestamptz,
  assigned_to uuid references public.profiles (id) on delete set null,
  -- Attribution, copied from the visitor's session at submission time.
  visitor_id uuid,
  session_id uuid,
  channel text,
  source text,
  medium text,
  campaign text,
  term text,
  content text,
  referrer text,
  landing_page text,
  page text,
  device text,
  country text,
  region text,
  city text
);
create index leads_created_at_idx on public.leads (created_at desc);
create index leads_status_idx on public.leads (status);

create table public.lead_activity (
  id bigint generated always as identity primary key,
  lead_id uuid not null references public.leads (id) on delete cascade,
  at timestamptz not null default now(),
  actor uuid references public.profiles (id) on delete set null,
  kind text not null,          -- note | status | assign
  body text,
  from_status public.lead_status,
  to_status public.lead_status
);
create index lead_activity_lead_idx on public.lead_activity (lead_id, at);

-- ------------------------------------------------------------- content ----
create type public.post_status as enum ('draft', 'published');

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  category text,
  tags text[] not null default '{}',
  body_html text,              -- articles written in the admin editor
  blocks jsonb,                -- the 43 migrated articles keep their original block structure
  cover_url text,
  cover_alt text,
  author_name text default 'ASET College',
  status public.post_status not null default 'draft',
  published_at timestamptz,
  seo_title text,
  seo_description text,
  reading_minutes integer,
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null
);
create index posts_published_idx on public.posts (status, published_at desc);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'media',
  path text not null unique,
  url text not null,
  name text not null,
  mime text,
  size bigint,
  width integer,
  height integer,
  alt text,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- spend & audit ----
create table public.ad_spend (
  id uuid primary key default gen_random_uuid(),
  period_start date not null,
  period_end date not null,
  channel text not null,       -- e.g. Paid Search, Paid Social
  campaign text,               -- matches utm_campaign
  amount numeric(12, 2) not null check (amount >= 0),
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (period_end >= period_start)
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text,
  entity_id text,
  meta jsonb not null default '{}'::jsonb
);

-- Keep updated_at current.
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger leads_touch before update on public.leads for each row execute function public.touch_updated_at();
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();

-- ------------------------------------------------------------------- RLS ----
alter table public.profiles enable row level security;
alter table public.visitors enable row level security;
alter table public.sessions enable row level security;
alter table public.events enable row level security;
alter table public.leads enable row level security;
alter table public.lead_activity enable row level security;
alter table public.posts enable row level security;
alter table public.media enable row level security;
alter table public.ad_spend enable row level security;
alter table public.audit_log enable row level security;

-- Staff: everyone sees the team; admins manage it; each person can update their own name.
create policy profiles_read on public.profiles for select to authenticated using (public.is_staff() or id = auth.uid());
create policy profiles_admin on public.profiles for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));

-- Analytics: read-only for all staff (written by the server only).
create policy visitors_read on public.visitors for select to authenticated using (public.is_staff());
create policy sessions_read on public.sessions for select to authenticated using (public.is_staff());
create policy events_read on public.events for select to authenticated using (public.is_staff());

-- Leads: admins and counsellors read and work them; only admins delete.
create policy leads_read on public.leads for select to authenticated using (public.has_role('admin', 'counsellor'));
create policy leads_update on public.leads for update to authenticated using (public.has_role('admin', 'counsellor')) with check (public.has_role('admin', 'counsellor'));
create policy leads_delete on public.leads for delete to authenticated using (public.has_role('admin'));
create policy lead_activity_read on public.lead_activity for select to authenticated using (public.has_role('admin', 'counsellor'));
create policy lead_activity_write on public.lead_activity for insert to authenticated with check (public.has_role('admin', 'counsellor') and actor = auth.uid());

-- Blog and media: admins and editors write; published posts are public.
create policy posts_public on public.posts for select to anon, authenticated using (status = 'published' or public.has_role('admin', 'editor'));
create policy posts_write on public.posts for all to authenticated using (public.has_role('admin', 'editor')) with check (public.has_role('admin', 'editor'));
create policy media_read on public.media for select to authenticated using (public.is_staff());
create policy media_write on public.media for all to authenticated using (public.has_role('admin', 'editor')) with check (public.has_role('admin', 'editor'));

-- Ad spend: admins only. Audit log: admins read; staff add their own entries.
create policy ad_spend_read on public.ad_spend for select to authenticated using (public.is_staff());
create policy ad_spend_write on public.ad_spend for all to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy audit_read on public.audit_log for select to authenticated using (public.has_role('admin'));
create policy audit_write on public.audit_log for insert to authenticated with check (public.is_staff() and actor = auth.uid());

-- --------------------------------------------------------------- storage ----
-- "media": public files for the site (blog images, PDFs, anything editors upload).
-- "submissions": private files sent with forms (photos, résumés); staff open them through short-lived signed URLs.
insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 52428800), ('submissions', 'submissions', false, 10485760)
on conflict (id) do nothing;

create policy media_objects_read on storage.objects for select using (bucket_id = 'media');
create policy media_objects_write on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.has_role('admin', 'editor'));
create policy media_objects_update on storage.objects for update to authenticated using (bucket_id = 'media' and public.has_role('admin', 'editor'));
create policy media_objects_delete on storage.objects for delete to authenticated using (bucket_id = 'media' and public.has_role('admin', 'editor'));
create policy submissions_objects_read on storage.objects for select to authenticated using (bucket_id = 'submissions' and public.has_role('admin', 'counsellor'));
