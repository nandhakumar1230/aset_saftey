import type { ReactNode } from "react";
import {
  CalendarCheck,
  Clock,
  Download,
  FileCheck2,
  Hourglass,
  Mail,
  MessageCircle,
  MousePointerClick,
  Phone,
  Send,
  UserCheck,
  Users,
  Waypoints,
} from "lucide-react";
import { CourseBars, Donut, EnquiryTrend, TrafficTrend } from "@/components/admin/dashboard/Charts";
import { RangePicker } from "@/components/admin/RangePicker";
import { Badge, Card, Empty, LinkButton, Notice, PageHeader, Stat, fmtDuration, fmtMoney, fmtNum, fmtPct } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { change, istDay, parseRange } from "@/lib/admin/range";
import { loadDashboard, type Dashboard, type Kpis } from "@/lib/analytics/dashboard";
import "../dashboard.css";

export const metadata = { title: "Dashboard" };

const DEPT: Record<string, string> = {
  aviation: "Aviation",
  logistics: "Logistics & Shipping",
  "fire-safety": "Fire & Safety",
  management: "Management",
  commerce: "Commerce",
  "hotel-management": "Hotel Management",
};
const STATUS: { key: string; label: string; tone: "blue" | "amber" | "violet" | "green" | "gray" }[] = [
  { key: "new", label: "Pending (not yet contacted)", tone: "amber" },
  { key: "contacted", label: "Contacted", tone: "blue" },
  { key: "qualified", label: "Qualified", tone: "violet" },
  { key: "admitted", label: "Admitted", tone: "green" },
  { key: "not_interested", label: "Not interested", tone: "gray" },
];
const FORM: Record<string, string> = { counselling: "Counselling form", apply: "Application form", contact: "Contact form", registration: "Placement registration", alumni: "Alumni form" };

const pct = (a: number, b: number) => (b > 0 ? (a / b) * 100 : null);
/** Change in a rate (percentage points become a relative change, like every other delta). */
const rateDelta = (a: number | null, b: number | null) => (a == null || b == null ? null : change(a, b));

/** Dashboard: website traffic, courses, enquiries, engagement and marketing for the chosen period. */
export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  const staff = await requireStaff("dashboard");
  const params = await searchParams;
  const range = parseRange(params);
  const { data, error } = await loadDashboard(range);

  return (
    <div className="a-dash">
      <PageHeader
        title="Dashboard"
        description={`Website traffic, enquiries and course performance for ${range.label} (${range.days === 1 ? "compared with the day before" : `compared with the ${range.days} days before`}). Hover over ⓘ for what each number means.`}
        actions={<RangePicker value={range.key} fromDay={range.fromDay} toDay={range.toDay} today={istDay(new Date())} />}
      />
      {params.denied && <Notice tone="warn">Your role doesn&rsquo;t include that section. Ask an administrator if you need it.</Notice>}
      {error && <Notice tone="error">The numbers couldn&rsquo;t be loaded ({error}). Refresh the page; if it keeps happening, tell the administrator.</Notice>}
      {data && (isEmpty(data) ? <NoData /> : <Body d={data} isAdmin={staff.role === "admin"} />)}
    </div>
  );
}

const isEmpty = (d: Dashboard) => d.kpi.sessions === 0 && d.kpi.enquiries === 0 && d.prev.sessions === 0 && d.prev.enquiries === 0;

function NoData() {
  return (
    <Card>
      <Empty title="No visits or enquiries in this period yet">
        <p>
          Numbers appear here as soon as people visit the website and send enquiries. Try a longer period (for example
          &ldquo;Last 30 days&rdquo;) above.
        </p>
      </Empty>
    </Card>
  );
}

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section className="a-dash__section" aria-labelledby={`${id}-h`}>
      <header className="a-dash__section-head">
        <h2 id={`${id}-h`}>{title}</h2>
        <p>{description}</p>
      </header>
      {children}
    </section>
  );
}

function Body({ d, isAdmin }: { d: Dashboard; isAdmin: boolean }) {
  const k = d.kpi;
  const p = d.prev;
  const dl = (key: keyof Kpis) => change(Number(k[key] ?? 0), Number(p[key] ?? 0));
  const conv = pct(k.admitted, k.enquiries);
  const convPrev = pct(p.admitted, p.enquiries);
  const formRate = pct(k.form_submits, k.sessions);
  const formRatePrev = pct(p.form_submits, p.sessions);
  const returning = d.new_vs_returning.returning;
  const statusTotal = Object.values(d.leads.status).reduce((s, n) => s + n, 0);
  const hasSpend = d.channel_cost.length > 0 || d.campaigns.some((c) => c.spend > 0);
  const courses = d.courses.map((c) => ({ ...c, name: DEPT[c.department] ?? c.department }));

  return (
    <>
      <Section id="overview" title="Overview" description="The headline numbers. Arrows compare with the previous period of the same length.">
        <div className="a-grid a-grid--stats">
          <Stat label="Unique visitors" icon={<Users />} value={fmtNum(k.visitors)} delta={dl("visitors")} help="Different people (browsers) who visited the website at least once in this period. Someone who visits three times counts once." />
          <Stat label="Sessions (visits)" icon={<Waypoints />} value={fmtNum(k.sessions)} delta={dl("sessions")} help="Separate visits to the website. A visit ends after 30 minutes without activity, so someone who visits three times counts three." />
          <Stat label="Enquiries submitted" icon={<Send />} value={fmtNum(k.enquiries)} delta={dl("enquiries")} help="Admission enquiries actually sent from the website: the counselling, application and contact forms, not counting those marked as spam. Alumni and placement registrations are not enquiries." />
          <Stat label="Enquiry button clicks" icon={<MousePointerClick />} value={fmtNum(k.enquire_clicks)} delta={dl("enquire_clicks")} help="Clicks on Enquire, Apply Now, counselling and similar buttons. A click is not an enquiry: many people click and never send the form." />
          <Stat label="Qualified leads" icon={<UserCheck />} value={fmtNum(k.qualified)} delta={dl("qualified")} help="Enquiries from this period that the team has marked Qualified or Admitted." />
          <Stat label="Pending enquiries" icon={<Hourglass />} value={fmtNum(k.pending)} delta={dl("pending")} deltaInverse help="Enquiries from this period still marked New: nobody has contacted them yet." />
          <Stat label="Enquiry-to-admission rate" icon={<CalendarCheck />} value={fmtPct(conv)} delta={rateDelta(conv, convPrev)} help="Admitted ÷ enquiries submitted, for enquiries received in this period. It grows as the team updates statuses." />
          <Stat label="Average engagement time" icon={<Clock />} value={fmtDuration(k.avg_engaged_ms)} delta={dl("avg_engaged_ms")} help="Average time per visit that the page was open in front of the visitor and they were active (scrolling, tapping, typing) in the last 30 seconds. Background tabs don't count." />
        </div>
      </Section>

      <Section id="traffic" title="Traffic" description="Who visits the website, where they come from and on what device.">
        <Card title="Unique visitors and sessions (visits)" description={d.grain === "month" ? "Per month (India time)." : "Per day (India time)."}>
          <TrafficTrend data={d.series} grain={d.grain} />
        </Card>
        <div className="a-grid a-grid--3">
          <Card title="Traffic sources" description="Visits by how people found the website.">
            <Donut title="Traffic sources" unit="visits" data={d.channels.map((c) => ({ name: c.channel, value: c.sessions }))} />
          </Card>
          <Card title="Mobile vs desktop" description="Visits by device type.">
            <Donut title="Devices" unit="visits" data={d.devices.devices.map((x) => ({ name: x.name, value: x.sessions }))} />
          </Card>
          <Card title="New vs returning visitors" description="New: first visit ever was in this period. Returning: had visited before.">
            <Donut title="New vs returning visitors" unit="visitors" data={[{ name: "New visitors", value: d.new_vs_returning.new }, { name: "Returning visitors", value: returning }]} />
          </Card>
        </div>
        <div className="a-grid a-grid--2">
          <Card title="Top sources" description="Search engines, social networks and sites that sent visits, with the enquiries they brought." flush>
            <Table
              head={["Source", "Channel", "Visits", "Enquiries"]}
              num={[2, 3]}
              rows={d.sources.slice(0, 12).map((s) => [s.source === "(direct)" ? <span className="a-muted">Direct (typed or bookmarked)</span> : s.source, s.channel, fmtNum(s.sessions), fmtNum(s.enquiries)])}
              empty="No visits yet."
            />
          </Card>
          <Card title="Where visitors are" description="Visits by city, from the visitor's internet connection (approximate)." flush>
            <Table
              head={["City", "State / region", "Visits", "Visitors"]}
              num={[2, 3]}
              rows={d.geo.cities.slice(0, 12).map((c) => [c.name, regionName(c.region, c.country), fmtNum(c.sessions), fmtNum(c.visitors ?? 0)])}
              empty="No location data yet."
            />
          </Card>
        </div>
        <div className="a-grid a-grid--3">
          <Card title="Countries" flush>
            <Table head={["Country", "Visits"]} num={[1]} rows={d.geo.countries.slice(0, 8).map((c) => [countryName(c.name), fmtNum(c.sessions)])} empty="No data." />
          </Card>
          <Card title="Browsers" flush>
            <Table head={["Browser", "Visits"]} num={[1]} rows={d.devices.browsers.map((c) => [c.name, fmtNum(c.sessions)])} empty="No data." />
          </Card>
          <Card title="Operating systems" flush>
            <Table head={["System", "Visits"]} num={[1]} rows={d.devices.os.map((c) => [c.name, fmtNum(c.sessions)])} empty="No data." />
          </Card>
        </div>
      </Section>

      <Section id="courses" title="Courses" description="Interest and enquiries for each department's course pages.">
        <div className="a-grid">
          <Card title="Visitors and enquiries by course" description="Unique visitors to each department's pages (blue) and enquiries for it (green).">
            <CourseBars data={courses} />
          </Card>
          <Card title="Course performance" description="Conversion rate: enquiries ÷ unique visitors to that course's pages." flush>
            <Table
              head={["Course", "Page views", "Unique visitors", "Enquiries", "Conversion", "Brochures"]}
              num={[1, 2, 3, 4, 5]}
              rows={[...courses].sort((a, b) => b.views - a.views).map((c) => [c.name, fmtNum(c.views), fmtNum(c.visitors), fmtNum(c.enquiries), fmtPct(c.conversion), fmtNum(c.brochures)])}
              empty="No course page views yet."
            />
            {d.leads.other_departments > 0 && (
              <p className="a-dash__note">{fmtNum(d.leads.other_departments)} enquiries in this period didn&rsquo;t name a course and aren&rsquo;t in this table.</p>
            )}
          </Card>
        </div>
      </Section>

      <Section id="enquiries" title="Enquiries" description="Admission enquiries (the counselling, application and contact forms) and how the team is following them up. Spam is left out.">
        <Card title="Enquiries submitted" description={d.grain === "month" ? "Per month (India time)." : "Per day (India time)."}>
          <EnquiryTrend data={d.series} grain={d.grain} />
        </Card>
        <div className="a-grid a-grid--3">
          <Card title="Lead status" description="Where this period's enquiries are now.">
            <ul className="a-funnel">
              <li>
                <span>Enquiries submitted</span>
                <strong>{fmtNum(k.enquiries)}</strong>
              </li>
              {STATUS.map((s) => {
                const n = d.leads.status[s.key] ?? 0;
                return (
                  <li key={s.key}>
                    <Badge tone={s.tone}>{s.label}</Badge>
                    <span className="a-funnel__bar" aria-hidden="true">
                      <span style={{ width: `${statusTotal ? (n / statusTotal) * 100 : 0}%` }} />
                    </span>
                    <strong>{fmtNum(n)}</strong>
                  </li>
                );
              })}
              <li className="a-funnel__total">
                <span>Enquiry-to-admission rate</span>
                <strong>{fmtPct(conv)}</strong>
              </li>
            </ul>
          </Card>
          <Card title="Enquiries by traffic source" description="How the people who enquired found the website." flush>
            <Table
              head={["Channel", "Visits", "Enquiries", "Rate"]}
              num={[1, 2, 3]}
              rows={[...d.channels].sort((a, b) => b.enquiries - a.enquiries).map((c) => [c.channel, fmtNum(c.sessions), fmtNum(c.enquiries), fmtPct(pct(c.enquiries, c.sessions))])}
              empty="No enquiries yet."
            />
          </Card>
          <Card title="Submissions by form" description="Every website form. Only the counselling, application and contact forms count as enquiries." flush>
            <Table
              head={["Form", "Submitted", "Counts as"]}
              num={[1]}
              rows={d.leads.forms.map((f) => [FORM[f.form] ?? f.form, fmtNum(f.enquiries), f.is_enquiry ? <Badge tone="green">Enquiry</Badge> : <Badge tone="gray">Other submission</Badge>])}
              empty="No forms submitted yet."
            />
          </Card>
        </div>
      </Section>

      <Section id="engagement" title="Engagement" description="How people use the website once they arrive.">
        <div className="a-grid a-grid--stats">
          <Stat label="Average engagement time" icon={<Clock />} value={fmtDuration(k.avg_engaged_ms)} delta={dl("avg_engaged_ms")} help="Average active time per visit, counting only while the page was in front of the visitor and they were active in the last 30 seconds." />
          <Stat label="Pages per visit" icon={<Waypoints />} value={k.pages_per_session.toLocaleString("en-IN")} delta={dl("pages_per_session")} help="Average number of pages viewed in one visit." />
          <Stat label="Enquiry form submission rate" icon={<FileCheck2 />} value={fmtPct(formRate, 2)} delta={rateDelta(formRate, formRatePrev)} help="Enquiry forms submitted (counselling, application and contact) ÷ sessions (visits). For example 2% means 2 enquiries for every 100 visits." />
          <Stat label="Brochure downloads" icon={<Download />} value={fmtNum(k.brochures)} delta={dl("brochures")} help="Times a course brochure (or any PDF on the website) was opened or downloaded." />
        </div>
        <Card title="Most visited pages" description="Page views: every time a page was opened. Entrances: visits that started on that page." flush>
          <Table
            head={["Page", "Page views", "Unique visitors", "Entrances"]}
            num={[1, 2, 3]}
            rows={d.pages.slice(0, 15).map((pg) => [<code key="p" className="a-path">{pg.path}</code>, fmtNum(pg.views), fmtNum(pg.visitors), fmtNum(pg.entrances)])}
            empty="No page views yet."
          />
        </Card>
      </Section>

      <Section id="marketing" title="Calls-to-action & campaigns" description="Button clicks on the website, and the enquiries and cost of each advertising campaign.">
        <div className="a-grid a-grid--stats">
          <Stat label="Enquiry button clicks" icon={<MousePointerClick />} value={fmtNum(k.enquire_clicks)} delta={dl("enquire_clicks")} help="Clicks on Enquire, Apply Now, counselling and similar buttons. These are clicks, not submitted enquiries." />
          <Stat label="Phone number clicks" icon={<Phone />} value={fmtNum(k.phone_clicks)} delta={dl("phone_clicks")} help="Taps on a phone number to call the college." />
          <Stat label="WhatsApp button clicks" icon={<MessageCircle />} value={fmtNum(k.whatsapp_clicks)} delta={dl("whatsapp_clicks")} help="Clicks on a WhatsApp chat button or link." />
          <Stat label="Email link clicks" icon={<Mail />} value={fmtNum(k.email_clicks)} delta={dl("email_clicks")} help="Clicks on an email address to write to the college." />
        </div>
        <Card
          title="Campaigns (UTM tracking)"
          description="Visits and enquiries from links tagged with utm_campaign. Cost per lead = ad spend in the period ÷ enquiries from that campaign."
          actions={isAdmin ? <LinkButton href="/ad-spend" size="sm">Enter ad spend</LinkButton> : undefined}
          flush
        >
          <Table
            head={["Campaign", "Channel", "Visits", "Enquiries", "Ad spend", "Cost per lead"]}
            num={[2, 3, 4, 5]}
            rows={d.campaigns.map((c) => [c.campaign, c.channel ?? "–", fmtNum(c.sessions), fmtNum(c.enquiries), c.spend > 0 ? fmtMoney(c.spend) : "–", fmtMoney(c.cost_per_lead)])}
            empty="No tagged campaign traffic in this period. Add ?utm_source=…&utm_medium=…&utm_campaign=… to the links in your ads and posts."
          />
        </Card>
        <Card title="Cost per lead by channel" description="Ad spend entered for the period (spread evenly over each entry's dates) ÷ enquiries from that channel." flush>
          {hasSpend ? (
            <Table
              head={["Channel", "Ad spend", "Enquiries", "Cost per lead"]}
              num={[1, 2, 3]}
              rows={d.channel_cost.map((c) => [c.channel, fmtMoney(c.spend), fmtNum(c.enquiries), fmtMoney(c.cost_per_lead)])}
              empty=""
            />
          ) : (
            <Empty title="No ad spend entered for this period">
              <p>{isAdmin ? "Enter what was spent on Google, Meta and other ads in Ad spend, and cost per lead appears here." : "An administrator can enter advertising spend, and cost per lead will appear here."}</p>
            </Empty>
          )}
        </Card>
      </Section>
    </>
  );
}

function Table({ head, rows, num = [], empty, label }: { head: string[]; rows: ReactNode[][]; num?: number[]; empty: string; label?: string }) {
  if (!rows.length) return <p className="a-dash__empty">{empty}</p>;
  // Focusable, so the table can be scrolled sideways with the keyboard on narrow screens.
  return (
    <div className="a-table-wrap" tabIndex={0} role="region" aria-label={label ?? `Table: ${head.join(", ")}`}>
      <table className="a-table">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" className={num.includes(i) ? "num" : undefined}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={num.includes(j) ? "num" : undefined}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Vercel sends ISO 3166-2 subdivision codes; Indian states are shown by name.
const IN_STATES: Record<string, string> = {
  AN: "Andaman & Nicobar", AP: "Andhra Pradesh", AR: "Arunachal Pradesh", AS: "Assam", BR: "Bihar", CH: "Chandigarh", CT: "Chhattisgarh", DL: "Delhi",
  DN: "Dadra & Nagar Haveli and Daman & Diu", GA: "Goa", GJ: "Gujarat", HP: "Himachal Pradesh", HR: "Haryana", JH: "Jharkhand", JK: "Jammu & Kashmir",
  KA: "Karnataka", KL: "Kerala", LA: "Ladakh", LD: "Lakshadweep", MH: "Maharashtra", ML: "Meghalaya", MN: "Manipur", MP: "Madhya Pradesh", MZ: "Mizoram",
  NL: "Nagaland", OR: "Odisha", PB: "Punjab", PY: "Puducherry", RJ: "Rajasthan", SK: "Sikkim", TG: "Telangana", TN: "Tamil Nadu", TR: "Tripura",
  UP: "Uttar Pradesh", UT: "Uttarakhand", WB: "West Bengal",
};
function regionName(region: string | null | undefined, country: string | null | undefined) {
  const r = region && country === "IN" ? (IN_STATES[region] ?? region) : region;
  const c = country && country !== "IN" ? countryName(country) : null;
  return [r, c].filter(Boolean).join(", ") || "–";
}

const regionNames = new Intl.DisplayNames(["en-IN"], { type: "region" });
function countryName(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return code;
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}
