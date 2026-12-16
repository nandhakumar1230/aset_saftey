import "server-only";
import { and, desc, eq, gte, inArray, lt, lte, ne, sql } from "drizzle-orm";
import { db, sessions, events, leads, adSpend, toMySqlDateTime } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import type { Range } from "@/lib/admin/range";

export type Kpis = {
  visitors: number;
  sessions: number;
  pageviews: number;
  new_visitors: number;
  avg_engaged_ms: number;
  pages_per_session: number;
  enquiries: number;
  form_submits: number;
  qualified: number;
  pending: number;
  admitted: number;
  brochures: number;
  enquire_clicks: number;
  phone_clicks: number;
  whatsapp_clicks: number;
  email_clicks: number;
  spend?: number;
};
export type SeriesPoint = { bucket: string; visitors: number; sessions: number; pageviews: number; enquiries: number };
export type Named = { name: string; sessions: number; visitors?: number; region?: string | null; country?: string | null };
export type Dashboard = {
  kpi: Kpis;
  prev: Kpis;
  grain: "day" | "month";
  series: SeriesPoint[];
  new_vs_returning: { new: number; returning: number };
  channels: { channel: string; sessions: number; visitors: number; enquiries: number }[];
  sources: { source: string; channel: string; sessions: number; visitors: number; enquiries: number }[];
  geo: { countries: Named[]; regions: Named[]; cities: Named[] };
  devices: { devices: Named[]; browsers: Named[]; os: Named[] };
  pages: { path: string; views: number; visitors: number; entrances: number }[];
  courses: { department: string; views: number; visitors: number; enquiries: number; brochures: number; conversion: number | null }[];
  leads: {
    status: Record<string, number>;
    forms: { form: string; enquiries: number; is_enquiry: boolean }[];
    other_departments: number;
  };
  campaigns: { campaign: string; channel: string | null; sessions: number; enquiries: number; spend: number; cost_per_lead: number | null }[];
  channel_cost: { channel: string; spend: number; enquiries: number; cost_per_lead: number | null }[];
};

const DEPTS = ["aviation", "logistics", "fire-safety", "management", "commerce", "hotel-management"];

async function computeKpis(fromIso: string, toIso: string, includeSpend = false): Promise<Kpis> {
  const [sRow] = await db
    .select({
      visitors: sql<number>`count(distinct ${sessions.visitorId})`,
      sessions: sql<number>`count(*)`,
      new_visitors: sql<number>`count(distinct case when ${sessions.isNewVisitor} = 1 then ${sessions.visitorId} end)`,
      avg_engaged_ms: sql<number>`coalesce(round(avg(${sessions.engagedMs})), 0)`,
      pages_per_session: sql<number>`coalesce(round(avg(${sessions.pageviews}), 2), 0)`,
    })
    .from(sessions)
    .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)));

  const [eRow] = await db
    .select({
      pageviews: sql<number>`count(case when ${events.type} = 'pageview' then 1 end)`,
      form_submits: sql<number>`count(case when ${events.type} = 'form_submit' and ${events.name} in ('counselling', 'apply', 'contact') then 1 end)`,
      brochures: sql<number>`count(case when ${events.type} = 'download' and ${events.name} = 'brochure' then 1 end)`,
      enquire_clicks: sql<number>`count(case when ${events.type} = 'click' and ${events.name} = 'enquire' then 1 end)`,
      phone_clicks: sql<number>`count(case when ${events.type} = 'click' and ${events.name} = 'phone' then 1 end)`,
      whatsapp_clicks: sql<number>`count(case when ${events.type} = 'click' and ${events.name} = 'whatsapp' then 1 end)`,
      email_clicks: sql<number>`count(case when ${events.type} = 'click' and ${events.name} = 'email' then 1 end)`,
    })
    .from(events)
    .where(and(gte(events.at, fromIso), lt(events.at, toIso)));

  const [lRow] = await db
    .select({
      enquiries: sql<number>`count(*)`,
      qualified: sql<number>`count(case when ${leads.status} in ('qualified', 'admitted') then 1 end)`,
      pending: sql<number>`count(case when ${leads.status} = 'new' then 1 end)`,
      admitted: sql<number>`count(case when ${leads.status} = 'admitted' then 1 end)`,
    })
    .from(leads)
    .where(
      and(
        gte(leads.createdAt, fromIso),
        lt(leads.createdAt, toIso),
        ne(leads.status, "spam"),
        inArray(leads.form, ["counselling", "apply", "contact"]),
      ),
    );

  let spend = 0;
  if (includeSpend) {
    const fromDate = fromIso.slice(0, 10);
    const toDate = toIso.slice(0, 10);
    const [spRow] = await db
      .select({
        total: sql<number>`coalesce(sum(
          ${adSpend.amount} * greatest(0, (
            least(datediff(${adSpend.periodEnd}, ${fromDate}) + 1, datediff(${toDate}, ${fromDate}))
            - greatest(0, datediff(${fromDate}, ${adSpend.periodStart}))
          )) / (datediff(${adSpend.periodEnd}, ${adSpend.periodStart}) + 1)
        ), 0)`,
      })
      .from(adSpend)
      .where(and(lte(adSpend.periodStart, toDate), gte(adSpend.periodEnd, fromDate)));
    spend = Math.round(Number(spRow?.total ?? 0) * 100) / 100;
  }

  return {
    visitors: Number(sRow?.visitors ?? 0),
    sessions: Number(sRow?.sessions ?? 0),
    pageviews: Number(eRow?.pageviews ?? 0),
    new_visitors: Number(sRow?.new_visitors ?? 0),
    avg_engaged_ms: Number(sRow?.avg_engaged_ms ?? 0),
    pages_per_session: Number(sRow?.pages_per_session ?? 0),
    enquiries: Number(lRow?.enquiries ?? 0),
    form_submits: Number(eRow?.form_submits ?? 0),
    qualified: Number(lRow?.qualified ?? 0),
    pending: Number(lRow?.pending ?? 0),
    admitted: Number(lRow?.admitted ?? 0),
    brochures: Number(eRow?.brochures ?? 0),
    enquire_clicks: Number(eRow?.enquire_clicks ?? 0),
    phone_clicks: Number(eRow?.phone_clicks ?? 0),
    whatsapp_clicks: Number(eRow?.whatsapp_clicks ?? 0),
    email_clicks: Number(eRow?.email_clicks ?? 0),
    ...(includeSpend ? { spend } : {}),
  };
}

export async function loadDashboard(r: Range): Promise<{ data: Dashboard | null; error: string | null }> {
  try {
    await requireStaff();
    const fromIso = toMySqlDateTime(r.from);
    const toIso = toMySqlDateTime(r.to);
    const prevFromIso = toMySqlDateTime(r.prevFrom);
    const prevToIso = toMySqlDateTime(r.prevTo);
    const grain = r.grain === "month" ? "month" : "day";
    const dateFormat = grain === "month" ? "%Y-%m-01" : "%Y-%m-%d";

    const [
      curKpi,
      prevKpi,
      seriesRows,
      channelRows,
      leadChannelRows,
      sourceRows,
      leadSourceRows,
      geoCountries,
      geoRegions,
      geoCities,
      devDevices,
      devBrowsers,
      devOs,
      pageViews,
      pageEntrances,
      courseViews,
      courseEnquiries,
      courseBrochures,
      leadStatuses,
      leadForms,
      campaignSessions,
      campaignLeads,
      spendEntries,
    ] = await Promise.all([
      computeKpis(fromIso, toIso, true),
      computeKpis(prevFromIso, prevToIso, false),

      // Series buckets
      db
        .select({
          bucket: sql<string>`date_format(${sessions.startedAt}, ${dateFormat})`,
          visitors: sql<number>`count(distinct ${sessions.visitorId})`,
          sessions: sql<number>`count(*)`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)))
        .groupBy(sql`date_format(${sessions.startedAt}, ${dateFormat})`),

      // Channels
      db
        .select({
          channel: sessions.channel,
          sessions: sql<number>`count(*)`,
          visitors: sql<number>`count(distinct ${sessions.visitorId})`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)))
        .groupBy(sessions.channel),

      db
        .select({
          channel: sql<string>`coalesce(${leads.channel}, 'Direct')`,
          enquiries: sql<number>`count(*)`,
        })
        .from(leads)
        .where(
          and(
            gte(leads.createdAt, fromIso),
            lt(leads.createdAt, toIso),
            ne(leads.status, "spam"),
            inArray(leads.form, ["counselling", "apply", "contact"]),
          ),
        )
        .groupBy(sql`coalesce(${leads.channel}, 'Direct')`),

      // Sources
      db
        .select({
          source: sql<string>`coalesce(${sessions.source}, '(direct)')`,
          channel: sessions.channel,
          sessions: sql<number>`count(*)`,
          visitors: sql<number>`count(distinct ${sessions.visitorId})`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)))
        .groupBy(sql`coalesce(${sessions.source}, '(direct)')`, sessions.channel)
        .orderBy(desc(sql`count(*)`))
        .limit(25),

      db
        .select({
          source: sql<string>`coalesce(${leads.source}, '(direct)')`,
          channel: sql<string>`coalesce(${leads.channel}, 'Direct')`,
          enquiries: sql<number>`count(*)`,
        })
        .from(leads)
        .where(
          and(
            gte(leads.createdAt, fromIso),
            lt(leads.createdAt, toIso),
            ne(leads.status, "spam"),
            inArray(leads.form, ["counselling", "apply", "contact"]),
          ),
        )
        .groupBy(sql`coalesce(${leads.source}, '(direct)')`, sql`coalesce(${leads.channel}, 'Direct')`),

      // Geo
      db
        .select({
          name: sql<string>`coalesce(${sessions.country}, 'Unknown')`,
          sessions: sql<number>`count(*)`,
          visitors: sql<number>`count(distinct ${sessions.visitorId})`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)))
        .groupBy(sql`coalesce(${sessions.country}, 'Unknown')`)
        .orderBy(desc(sql`count(*)`))
        .limit(15),

      db
        .select({
          name: sql<string>`coalesce(${sessions.region}, 'Unknown')`,
          country: sessions.country,
          sessions: sql<number>`count(*)`,
          visitors: sql<number>`count(distinct ${sessions.visitorId})`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)))
        .groupBy(sql`coalesce(${sessions.region}, 'Unknown')`, sessions.country)
        .orderBy(desc(sql`count(*)`))
        .limit(15),

      db
        .select({
          name: sql<string>`coalesce(${sessions.city}, 'Unknown')`,
          region: sessions.region,
          country: sessions.country,
          sessions: sql<number>`count(*)`,
          visitors: sql<number>`count(distinct ${sessions.visitorId})`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)))
        .groupBy(sql`coalesce(${sessions.city}, 'Unknown')`, sessions.region, sessions.country)
        .orderBy(desc(sql`count(*)`))
        .limit(20),

      // Devices
      db
        .select({
          name: sql<string>`coalesce(${sessions.device}, 'Unknown')`,
          sessions: sql<number>`count(*)`,
          visitors: sql<number>`count(distinct ${sessions.visitorId})`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)))
        .groupBy(sql`coalesce(${sessions.device}, 'Unknown')`),

      db
        .select({
          name: sql<string>`coalesce(${sessions.browser}, 'Other')`,
          sessions: sql<number>`count(*)`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)))
        .groupBy(sql`coalesce(${sessions.browser}, 'Other')`)
        .orderBy(desc(sql`count(*)`))
        .limit(8),

      db
        .select({
          name: sql<string>`coalesce(${sessions.os}, 'Other')`,
          sessions: sql<number>`count(*)`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)))
        .groupBy(sql`coalesce(${sessions.os}, 'Other')`)
        .orderBy(desc(sql`count(*)`))
        .limit(8),

      // Top Pages
      db
        .select({
          path: sql<string>`${events.path}`,
          views: sql<number>`count(*)`,
          visitors: sql<number>`count(distinct ${events.visitorId})`,
        })
        .from(events)
        .where(and(gte(events.at, fromIso), lt(events.at, toIso), eq(events.type, "pageview")))
        .groupBy(events.path)
        .orderBy(desc(sql`count(*)`))
        .limit(20),

      db
        .select({
          path: sql<string>`${sessions.landingPage}`,
          entrances: sql<number>`count(*)`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso)))
        .groupBy(sessions.landingPage),

      // Courses
      db
        .select({
          department: events.department,
          views: sql<number>`count(*)`,
          visitors: sql<number>`count(distinct ${events.visitorId})`,
        })
        .from(events)
        .where(and(gte(events.at, fromIso), lt(events.at, toIso), eq(events.type, "pageview")))
        .groupBy(events.department),

      db
        .select({
          department: leads.department,
          enquiries: sql<number>`count(*)`,
        })
        .from(leads)
        .where(
          and(
            gte(leads.createdAt, fromIso),
            lt(leads.createdAt, toIso),
            ne(leads.status, "spam"),
            inArray(leads.form, ["counselling", "apply", "contact"]),
          ),
        )
        .groupBy(leads.department),

      db
        .select({
          department: events.department,
          brochures: sql<number>`count(*)`,
        })
        .from(events)
        .where(and(gte(events.at, fromIso), lt(events.at, toIso), eq(events.type, "download"), eq(events.name, "brochure")))
        .groupBy(events.department),

      // Lead status breakdown
      db
        .select({
          status: leads.status,
          count: sql<number>`count(*)`,
        })
        .from(leads)
        .where(
          and(
            gte(leads.createdAt, fromIso),
            lt(leads.createdAt, toIso),
            inArray(leads.form, ["counselling", "apply", "contact"]),
          ),
        )
        .groupBy(leads.status),

      // Lead forms breakdown
      db
        .select({
          form: leads.form,
          count: sql<number>`count(*)`,
        })
        .from(leads)
        .where(and(gte(leads.createdAt, fromIso), lt(leads.createdAt, toIso), ne(leads.status, "spam")))
        .groupBy(leads.form)
        .orderBy(desc(sql`count(*)`)),

      // Campaigns
      db
        .select({
          campaign: sessions.campaign,
          channel: sql<string>`max(${sessions.channel})`,
          sessions: sql<number>`count(*)`,
        })
        .from(sessions)
        .where(and(gte(sessions.startedAt, fromIso), lt(sessions.startedAt, toIso), sql`${sessions.campaign} is not null`))
        .groupBy(sessions.campaign),

      db
        .select({
          campaign: leads.campaign,
          enquiries: sql<number>`count(*)`,
        })
        .from(leads)
        .where(and(gte(leads.createdAt, fromIso), lt(leads.createdAt, toIso), sql`${leads.campaign} is not null`, ne(leads.status, "spam")))
        .groupBy(leads.campaign),

      // Ad spend
      db
        .select({
          channel: adSpend.channel,
          campaign: adSpend.campaign,
          amount: adSpend.amount,
        })
        .from(adSpend)
        .where(and(lte(adSpend.periodStart, toIso.slice(0, 10)), gte(adSpend.periodEnd, fromIso.slice(0, 10)))),
    ]);

    // Map channels
    const leadChanMap = new Map(leadChannelRows.map((r) => [r.channel, Number(r.enquiries)]));
    const channels = channelRows.map((c) => ({
      channel: c.channel,
      sessions: Number(c.sessions),
      visitors: Number(c.visitors),
      enquiries: leadChanMap.get(c.channel) ?? 0,
    }));

    // Map sources
    const leadSourceMap = new Map(leadSourceRows.map((r) => [`${r.source}:::${r.channel}`, Number(r.enquiries)]));
    const sources = sourceRows.map((s) => ({
      source: s.source,
      channel: s.channel,
      sessions: Number(s.sessions),
      visitors: Number(s.visitors),
      enquiries: leadSourceMap.get(`${s.source}:::${s.channel}`) ?? 0,
    }));

    // Map pages
    const entranceMap = new Map(pageEntrances.map((e) => [e.path, Number(e.entrances)]));
    const pages = pageViews.map((p) => ({
      path: p.path,
      views: Number(p.views),
      visitors: Number(p.visitors),
      entrances: entranceMap.get(p.path) ?? 0,
    }));

    // Map courses
    const cViews = new Map(courseViews.map((r) => [r.department, { views: Number(r.views), visitors: Number(r.visitors) }]));
    const cEnq = new Map(courseEnquiries.map((r) => [r.department, Number(r.enquiries)]));
    const cBro = new Map(courseBrochures.map((r) => [r.department, Number(r.brochures)]));
    const courses = DEPTS.map((dept) => {
      const v = cViews.get(dept) ?? { views: 0, visitors: 0 };
      const q = cEnq.get(dept) ?? 0;
      const b = cBro.get(dept) ?? 0;
      return {
        department: dept,
        views: v.views,
        visitors: v.visitors,
        enquiries: q,
        brochures: b,
        conversion: v.visitors > 0 ? Math.round((10000 * q) / v.visitors) / 100 : null,
      };
    });

    // Leads by status and form
    const statusMap: Record<string, number> = {};
    leadStatuses.forEach((s) => {
      statusMap[s.status] = Number(s.count);
    });

    const forms = leadForms.map((f) => ({
      form: f.form,
      enquiries: Number(f.count),
      is_enquiry: ["counselling", "apply", "contact"].includes(f.form),
    }));

    // Campaigns & Cost per lead
    const campMap = new Map<string, { channel: string | null; sessions: number; enquiries: number; spend: number }>();
    campaignSessions.forEach((cs) => {
      if (!cs.campaign) return;
      campMap.set(cs.campaign, {
        channel: cs.channel,
        sessions: Number(cs.sessions),
        enquiries: 0,
        spend: 0,
      });
    });
    campaignLeads.forEach((cl) => {
      if (!cl.campaign) return;
      const entry = campMap.get(cl.campaign) ?? { channel: null, sessions: 0, enquiries: 0, spend: 0 };
      entry.enquiries += Number(cl.enquiries);
      campMap.set(cl.campaign, entry);
    });
    spendEntries.forEach((sp) => {
      if (!sp.campaign) return;
      const entry = campMap.get(sp.campaign) ?? { channel: sp.channel, sessions: 0, enquiries: 0, spend: 0 };
      entry.spend += Number(sp.amount);
      campMap.set(sp.campaign, entry);
    });

    const campaigns = Array.from(campMap.entries()).map(([campaign, val]) => ({
      campaign,
      channel: val.channel,
      sessions: val.sessions,
      enquiries: val.enquiries,
      spend: Math.round(val.spend * 100) / 100,
      cost_per_lead: val.spend > 0 && val.enquiries > 0 ? Math.round((val.spend / val.enquiries) * 100) / 100 : null,
    }));

    // Channel costs
    const chanSpendMap = new Map<string, number>();
    spendEntries.forEach((sp) => {
      chanSpendMap.set(sp.channel, (chanSpendMap.get(sp.channel) ?? 0) + Number(sp.amount));
    });
    const channel_cost = Array.from(chanSpendMap.entries()).map(([channel, spend]) => {
      const enquiries = leadChanMap.get(channel) ?? 0;
      return {
        channel,
        spend: Math.round(spend * 100) / 100,
        enquiries,
        cost_per_lead: spend > 0 && enquiries > 0 ? Math.round((spend / enquiries) * 100) / 100 : null,
      };
    });

    const series: SeriesPoint[] = seriesRows.map((s) => ({
      bucket: s.bucket,
      visitors: Number(s.visitors),
      sessions: Number(s.sessions),
      pageviews: 0,
      enquiries: 0,
    }));

    return {
      data: {
        kpi: curKpi,
        prev: prevKpi,
        grain,
        series,
        new_vs_returning: {
          new: curKpi.new_visitors,
          returning: Math.max(0, curKpi.visitors - curKpi.new_visitors),
        },
        channels,
        sources,
        geo: {
          countries: geoCountries.map((c) => ({ name: c.name, sessions: Number(c.sessions), visitors: Number(c.visitors) })),
          regions: geoRegions.map((r) => ({ name: r.name, country: r.country, sessions: Number(r.sessions), visitors: Number(r.visitors) })),
          cities: geoCities.map((c) => ({ name: c.name, region: c.region, country: c.country, sessions: Number(c.sessions), visitors: Number(c.visitors) })),
        },
        devices: {
          devices: devDevices.map((d) => ({ name: d.name, sessions: Number(d.sessions), visitors: Number(d.visitors) })),
          browsers: devBrowsers.map((b) => ({ name: b.name, sessions: Number(b.sessions) })),
          os: devOs.map((o) => ({ name: o.name, sessions: Number(o.sessions) })),
        },
        pages,
        courses,
        leads: {
          status: statusMap,
          forms,
          other_departments: 0,
        },
        campaigns,
        channel_cost,
      },
      error: null,
    };
  } catch (err) {
    console.error("[analytics] dashboard error:", err);
    return { data: null, error: err instanceof Error ? err.message : "Failed to load dashboard data" };
  }
}
