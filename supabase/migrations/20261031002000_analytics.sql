-- ASET admin analytics: the ingest function the public site's tracker calls (through /api/t, with the secret key)
-- and the dashboard's aggregation (one call per period, for staff). Safe to run more than once.

-- ---------------------------------------------------------------- ingest ----
-- One tracked hit: upserts the visitor and the session, then records the event. Called only by the server
-- (service_role); the route handler has already validated and trimmed every field, classified the channel and
-- parsed the user agent. `kind` is pageview | click | download | engagement (engagement only adds engaged time).
create or replace function public.track(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_vid uuid := (p ->> 'visitor_id')::uuid;
  v_sid uuid := (p ->> 'session_id')::uuid;
  v_kind text := p ->> 'kind';
  v_path text := p ->> 'path';
  v_engaged bigint := greatest(0, least(coalesce((p ->> 'engaged_ms')::bigint, 0), 1800000));
  v_new_visitor boolean;
  v_owner uuid;
begin
  if v_vid is null or v_sid is null or v_kind not in ('pageview', 'click', 'download', 'engagement') then
    return;
  end if;

  -- Visitor: a first sighting makes this a new visitor.
  insert into visitors (id, first_channel, first_source)
  values (v_vid, p ->> 'channel', p ->> 'source')
  on conflict (id) do update set last_seen_at = now()
  returning (xmax = 0) into v_new_visitor;

  -- Session: created by its first hit (which carries the attribution); a session id belongs to one visitor.
  select visitor_id into v_owner from sessions where id = v_sid;
  if v_owner is null then
    insert into sessions (id, visitor_id, is_new_visitor, landing_page, exit_page, referrer, referrer_host, channel, source,
                          medium, campaign, term, content, device, browser, os, country, region, city)
    values (v_sid, v_vid, v_new_visitor, coalesce(p ->> 'landing_page', v_path), v_path, p ->> 'referrer', p ->> 'referrer_host',
            coalesce(p ->> 'channel', 'Direct'), p ->> 'source', p ->> 'medium', p ->> 'campaign', p ->> 'term', p ->> 'content',
            p ->> 'device', p ->> 'browser', p ->> 'os', p ->> 'country', p ->> 'region', p ->> 'city')
    on conflict (id) do nothing;
    if found then
      update visitors set sessions = sessions + 1 where id = v_vid;
    end if;
  elsif v_owner <> v_vid then
    return;
  end if;

  update sessions set
    last_seen_at = now(),
    pageviews = pageviews + (v_kind = 'pageview')::int,
    exit_page = case when v_kind = 'pageview' then v_path else exit_page end,
    engaged_ms = engaged_ms + v_engaged
  where id = v_sid;

  if v_kind <> 'engagement' then
    insert into events (visitor_id, session_id, type, name, path, department, label, meta)
    values (v_vid, v_sid, v_kind, p ->> 'name', v_path, p ->> 'department', p ->> 'label',
            case when jsonb_typeof(p -> 'meta') = 'object' then p -> 'meta' else '{}'::jsonb end);
  end if;
end $$;

revoke all on function public.track(jsonb) from public, anon, authenticated;
grant execute on function public.track(jsonb) to service_role;

-- Indexes the dashboard's queries lean on.
create index if not exists events_type_dept_at_idx on public.events (type, department, at);
create index if not exists leads_created_status_idx on public.leads (created_at, status);

-- ------------------------------------------------------------- dashboard ----
-- Every dashboard metric (fixes/oct31/METRICS.md) for [p_from, p_to), with the previous period [p_prev_from,
-- p_prev_to) for the headline numbers. Buckets are IST days or months. Spam is left out everywhere.
-- "Enquiries" are admission enquiries only: the counselling, apply and contact forms. Alumni and placement (current
-- student) registrations are other submissions: listed under "by form", never counted as enquiries.
-- Security definer with a staff check: every role sees the dashboard, and it returns only totals, never a
-- person's details.
create or replace function public.analytics_dashboard(
  p_from timestamptz, p_to timestamptz, p_prev_from timestamptz, p_prev_to timestamptz, p_grain text default 'day'
) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  g text := case when p_grain = 'month' then 'month' else 'day' end;
  result jsonb;
begin
  if not public.is_staff() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_to <= p_from or p_to - p_from > interval '800 days' then
    raise exception 'invalid period' using errcode = '22023';
  end if;

  with
  s as (select * from sessions where started_at >= p_from and started_at < p_to),
  sp as (select * from sessions where started_at >= p_prev_from and started_at < p_prev_to),
  e as (select * from events where at >= p_from and at < p_to),
  ep as (select * from events where at >= p_prev_from and at < p_prev_to),
  la as (select * from leads where created_at >= p_from and created_at < p_to and status <> 'spam'),
  l as (select * from la where form in ('counselling', 'apply', 'contact')),
  lp as (select * from leads where created_at >= p_prev_from and created_at < p_prev_to and status <> 'spam'
           and form in ('counselling', 'apply', 'contact')),
  depts(dept, ord) as (values ('aviation', 1), ('logistics', 2), ('fire-safety', 3), ('management', 4), ('commerce', 5), ('hotel-management', 6)),
  -- Ad spend in the period: each entry pro-rated by the share of its days that fall inside the period.
  spend as (
    select a.channel, a.campaign,
           a.amount * greatest(0, (least(a.period_end + 1, ((p_to at time zone 'Asia/Kolkata') - interval '1 microsecond')::date + 1)
                                   - greatest(a.period_start, (p_from at time zone 'Asia/Kolkata')::date)))::numeric
                    / (a.period_end - a.period_start + 1) as amount
    from ad_spend a
  ),
  kpi as (
    select jsonb_build_object(
      'visitors', (select count(distinct visitor_id) from s),
      'sessions', (select count(*) from s),
      'pageviews', (select count(*) from e where type = 'pageview'),
      'new_visitors', (select count(distinct visitor_id) from s where is_new_visitor),
      'avg_engaged_ms', (select coalesce(round(avg(engaged_ms)), 0) from s),
      'pages_per_session', (select coalesce(round(avg(pageviews)::numeric, 2), 0) from s),
      'enquiries', (select count(*) from l),
      'form_submits', (select count(*) from e where type = 'form_submit' and name in ('counselling', 'apply', 'contact')),
      'qualified', (select count(*) from l where status in ('qualified', 'admitted')),
      'pending', (select count(*) from l where status = 'new'),
      'admitted', (select count(*) from l where status = 'admitted'),
      'brochures', (select count(*) from e where type = 'download' and name = 'brochure'),
      'enquire_clicks', (select count(*) from e where type = 'click' and name = 'enquire'),
      'phone_clicks', (select count(*) from e where type = 'click' and name = 'phone'),
      'whatsapp_clicks', (select count(*) from e where type = 'click' and name = 'whatsapp'),
      'email_clicks', (select count(*) from e where type = 'click' and name = 'email'),
      'spend', (select round(coalesce(sum(amount), 0), 2) from spend)
    ) as cur,
    jsonb_build_object(
      'visitors', (select count(distinct visitor_id) from sp),
      'sessions', (select count(*) from sp),
      'pageviews', (select count(*) from ep where type = 'pageview'),
      'new_visitors', (select count(distinct visitor_id) from sp where is_new_visitor),
      'avg_engaged_ms', (select coalesce(round(avg(engaged_ms)), 0) from sp),
      'pages_per_session', (select coalesce(round(avg(pageviews)::numeric, 2), 0) from sp),
      'enquiries', (select count(*) from lp),
      'form_submits', (select count(*) from ep where type = 'form_submit' and name in ('counselling', 'apply', 'contact')),
      'qualified', (select count(*) from lp where status in ('qualified', 'admitted')),
      'pending', (select count(*) from lp where status = 'new'),
      'admitted', (select count(*) from lp where status = 'admitted'),
      'brochures', (select count(*) from ep where type = 'download' and name = 'brochure'),
      'enquire_clicks', (select count(*) from ep where type = 'click' and name = 'enquire'),
      'phone_clicks', (select count(*) from ep where type = 'click' and name = 'phone'),
      'whatsapp_clicks', (select count(*) from ep where type = 'click' and name = 'whatsapp'),
      'email_clicks', (select count(*) from ep where type = 'click' and name = 'email')
    ) as prev
  ),
  buckets as (
    select b::date as day
    from generate_series(date_trunc(g, p_from at time zone 'Asia/Kolkata'),
                         (p_to at time zone 'Asia/Kolkata') - interval '1 microsecond', ('1 ' || g)::interval) b
  ),
  series as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'bucket', to_char(b.day, 'YYYY-MM-DD'),
      'visitors', coalesce(sv.visitors, 0), 'sessions', coalesce(sv.sessions, 0),
      'pageviews', coalesce(pv.n, 0), 'enquiries', coalesce(lv.n, 0)
    ) order by b.day), '[]'::jsonb) as j
    from buckets b
    left join (select date_trunc(g, started_at at time zone 'Asia/Kolkata')::date d, count(distinct visitor_id) visitors, count(*) sessions
               from s group by 1) sv on sv.d = b.day
    left join (select date_trunc(g, at at time zone 'Asia/Kolkata')::date d, count(*) n from e where type = 'pageview' group by 1) pv on pv.d = b.day
    left join (select date_trunc(g, created_at at time zone 'Asia/Kolkata')::date d, count(*) n from l group by 1) lv on lv.d = b.day
  ),
  -- New vs returning, counted per visitor: new if their first-ever session falls in the period.
  nvr as (
    select jsonb_build_object(
      'new', count(*) filter (where is_new), 'returning', count(*) filter (where not is_new)
    ) as j
    from (select visitor_id, bool_or(is_new_visitor) is_new from s group by visitor_id) x
  ),
  channels as (
    select coalesce(jsonb_agg(jsonb_build_object('channel', c.channel, 'sessions', c.sessions, 'visitors', c.visitors,
                                                 'enquiries', coalesce(lc.n, 0)) order by c.sessions desc), '[]'::jsonb) as j
    from (select channel, count(*) sessions, count(distinct visitor_id) visitors from s group by channel) c
    left join (select coalesce(channel, 'Direct') channel, count(*) n from l group by 1) lc on lc.channel = c.channel
  ),
  sources as (
    select coalesce(jsonb_agg(x order by (x ->> 'sessions')::int desc, (x ->> 'enquiries')::int desc), '[]'::jsonb) as j
    from (
      select jsonb_build_object('source', coalesce(a.source, b.source), 'channel', coalesce(a.channel, b.channel),
                                'sessions', coalesce(a.sessions, 0), 'visitors', coalesce(a.visitors, 0), 'enquiries', coalesce(b.n, 0)) x
      from (select coalesce(source, '(direct)') source, channel, count(*) sessions, count(distinct visitor_id) visitors
            from s group by 1, 2 order by 3 desc limit 25) a
      full join (select coalesce(source, '(direct)') source, coalesce(channel, 'Direct') channel, count(*) n from l group by 1, 2) b
        on a.source = b.source and a.channel = b.channel
      limit 30
    ) t
  ),
  geo as (
    select jsonb_build_object(
      'countries', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'sessions', n, 'visitors', v) order by n desc), '[]'::jsonb)
                    from (select coalesce(country, 'Unknown') name, count(*) n, count(distinct visitor_id) v from s group by 1 order by 2 desc limit 15) t),
      'regions', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'country', country, 'sessions', n, 'visitors', v) order by n desc), '[]'::jsonb)
                  from (select coalesce(region, 'Unknown') name, country, count(*) n, count(distinct visitor_id) v from s group by 1, 2 order by 3 desc limit 15) t),
      'cities', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'region', region, 'country', country, 'sessions', n, 'visitors', v) order by n desc), '[]'::jsonb)
                 from (select coalesce(city, 'Unknown') name, region, country, count(*) n, count(distinct visitor_id) v from s group by 1, 2, 3 order by 4 desc limit 20) t)
    ) as j
  ),
  devices as (
    select jsonb_build_object(
      'devices', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'sessions', n, 'visitors', v) order by n desc), '[]'::jsonb)
                  from (select coalesce(device, 'Unknown') name, count(*) n, count(distinct visitor_id) v from s group by 1) t),
      'browsers', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'sessions', n) order by n desc), '[]'::jsonb)
                   from (select coalesce(browser, 'Other') name, count(*) n from s group by 1 order by 2 desc limit 8) t),
      'os', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'sessions', n) order by n desc), '[]'::jsonb)
             from (select coalesce(os, 'Other') name, count(*) n from s group by 1 order by 2 desc limit 8) t)
    ) as j
  ),
  pages as (
    select coalesce(jsonb_agg(jsonb_build_object('path', pv.path, 'views', pv.n, 'visitors', pv.v, 'entrances', coalesce(en.n, 0)) order by pv.n desc), '[]'::jsonb) as j
    from (select path, count(*) n, count(distinct visitor_id) v from e where type = 'pageview' group by path order by 2 desc limit 20) pv
    left join (select landing_page, count(*) n from s group by 1) en on en.landing_page = pv.path
  ),
  courses as (
    select jsonb_agg(jsonb_build_object(
      'department', d.dept, 'views', coalesce(v.views, 0), 'visitors', coalesce(v.visitors, 0),
      'enquiries', coalesce(q.n, 0), 'brochures', coalesce(b.n, 0),
      'conversion', case when coalesce(v.visitors, 0) > 0 then round(100.0 * coalesce(q.n, 0) / v.visitors, 2) end
    ) order by d.ord) as j
    from depts d
    left join (select department, count(*) views, count(distinct visitor_id) visitors from e where type = 'pageview' group by 1) v on v.department = d.dept
    left join (select department, count(*) n from l group by 1) q on q.department = d.dept
    left join (select department, count(*) n from e where type = 'download' and name = 'brochure' group by 1) b on b.department = d.dept
  ),
  leads_by as (
    select jsonb_build_object(
      'status', (select coalesce(jsonb_object_agg(status, n), '{}'::jsonb) from (select status::text, count(*) n from l group by 1) t),
      'forms', (select coalesce(jsonb_agg(jsonb_build_object('form', form, 'enquiries', n, 'is_enquiry', form in ('counselling', 'apply', 'contact'))
                                  order by form in ('counselling', 'apply', 'contact') desc, n desc), '[]'::jsonb)
                from (select form, count(*) n from la group by 1) t),
      'other_departments', (select count(*) from l where department is null or department not in (select dept from depts))
    ) as j
  ),
  campaigns as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'campaign', c.campaign, 'channel', c.channel, 'sessions', coalesce(c.sessions, 0), 'enquiries', coalesce(c.enquiries, 0),
      'spend', round(c.spend, 2),
      'cost_per_lead', case when c.spend > 0 and c.enquiries > 0 then round(c.spend / c.enquiries, 2) end
    ) order by c.enquiries desc nulls last, c.sessions desc nulls last), '[]'::jsonb) as j
    from (
      select k.campaign, max(k.channel) channel, sum(k.sessions) sessions, sum(k.enquiries) enquiries, sum(k.spend) spend
      from (
        select campaign, max(channel) channel, count(*) sessions, 0 enquiries, 0::numeric spend from s where campaign is not null group by campaign
        union all select campaign, max(channel), 0, count(*), 0 from l where campaign is not null group by campaign
        union all select campaign, max(channel), 0, 0, sum(amount) from spend where campaign is not null group by campaign
      ) k group by k.campaign
    ) c
  ),
  channel_cost as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'channel', x.channel, 'spend', round(x.spend, 2), 'enquiries', coalesce(q.n, 0),
      'cost_per_lead', case when coalesce(q.n, 0) > 0 then round(x.spend / q.n, 2) end
    ) order by x.spend desc), '[]'::jsonb) as j
    from (select channel, sum(amount) spend from spend group by channel having sum(amount) > 0) x
    left join (select coalesce(channel, 'Direct') channel, count(*) n from l group by 1) q on q.channel = x.channel
  )
  select jsonb_build_object(
    'kpi', (select cur from kpi), 'prev', (select prev from kpi), 'grain', g,
    'series', (select j from series), 'new_vs_returning', (select j from nvr),
    'channels', (select j from channels), 'sources', (select j from sources),
    'geo', (select j from geo), 'devices', (select j from devices), 'pages', (select j from pages),
    'courses', (select j from courses), 'leads', (select j from leads_by),
    'campaigns', (select j from campaigns), 'channel_cost', (select j from channel_cost)
  ) into result;
  return result;
end $$;

revoke all on function public.analytics_dashboard(timestamptz, timestamptz, timestamptz, timestamptz, text) from public, anon;
grant execute on function public.analytics_dashboard(timestamptz, timestamptz, timestamptz, timestamptz, text) to authenticated;
