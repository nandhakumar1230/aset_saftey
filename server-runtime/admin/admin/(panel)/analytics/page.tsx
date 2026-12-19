import { BarChart3, Clock, Eye, Globe, MonitorSmartphone, MousePointerClick, Users, UserPlus, Waypoints } from "lucide-react";
import { Card, Notice, PageHeader, Stat, fmtDuration, fmtNum, fmtPct } from "@/components/admin/ui";
import { RangePicker } from "@/components/admin/RangePicker";
import { RealtimeAnalytics } from "@/components/admin/RealtimeAnalytics";
import { requireStaff } from "@/lib/admin/auth";
import { istDay, parseRange } from "@/lib/admin/range";
import { loadGA4 } from "@/lib/admin/ga4";
import "../../dashboard.css";

export const metadata = { title: "Google Analytics" };
export const dynamic = "force-dynamic";
type Row = { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] };

function Report({ title, description, rows, unit, waiting }: { title: string; description: string; rows?: Row[]; unit: string; waiting: boolean }) {
  return (
    <Card title={title} description={description}>
      {waiting ? <p className="a-muted">Available when GA4 reporting is connected.</p> : !rows?.length ? <p className="a-muted">No data for this period.</p> : (
        <div className="a-table-wrap"><table className="a-table"><thead><tr><th scope="col">Details</th><th scope="col">{unit}</th></tr></thead>
          <tbody>{rows.map((row, i) => <tr key={i}><td>{row.dimensionValues?.map((v) => v.value || "(not set)").join(" · ")}</td><td>{fmtNum(Number(row.metricValues?.[0]?.value ?? 0))}</td></tr>)}</tbody>
        </table></div>
      )}
    </Card>
  );
}
export default async function AnalyticsPage({ searchParams }: PageProps<"/admin/analytics">) {
  await requireStaff("analytics");
  const range = parseRange(await searchParams);
  const result = await loadGA4(range);
  const data = result.status === "ready" ? result.data : null;
  const m = data?.metrics;
  const available = Boolean(data);
  const value = (i: number) => available ? fmtNum(m?.[i] ?? 0) : "–";
  return (
    <div className="a-dash">
      <PageHeader title="Website analytics" description="Google Analytics 4 reports for the selected period." actions={<RangePicker value={range.key} fromDay={range.fromDay} toDay={range.toDay} today={istDay(new Date())} />} />
      {result.status === "not-configured" && <Notice tone="info">GA4 reporting is not connected yet. Add the numeric property ID and a service account with read-only access to see real reports. The measurement ID alone cannot retrieve data.</Notice>}
      {result.status === "unavailable" && <Notice tone="error">GA4 reports could not be loaded. Check the property ID, service account permissions and API configuration.</Notice>}
      <RealtimeAnalytics />
      <section className="a-dash__section" aria-labelledby="ga-overview">
        <div className="a-dash__section-head"><h2 id="ga-overview">Overview</h2><p>{range.label}. GA4 data may take time to appear.</p></div>
        <div className="a-grid a-grid--stats">
          <Stat label="Active users" icon={<Users />} value={value(0)} />
          <Stat label="Sessions" icon={<Waypoints />} value={value(1)} />
          <Stat label="Page views" icon={<Eye />} value={value(2)} />
          <Stat label="Avg engagement per user" icon={<Clock />} value={available ? fmtDuration((m?.[0] ? (m[3] ?? 0) / m[0] : 0) * 1000) : "–"} />
          <Stat label="Engagement rate" icon={<BarChart3 />} value={available ? fmtPct((m?.[4] ?? 0) * 100) : "–"} />
          <Stat label="New users" icon={<UserPlus />} value={value(5)} />
          <Stat label="Average session duration" icon={<Clock />} value={available ? fmtDuration((m?.[6] ?? 0) * 1000) : "–"} />
        </div>
      </section>
      <section className="a-dash__section" aria-labelledby="ga-breakdowns">
        <div className="a-dash__section-head"><h2 id="ga-breakdowns">Reports</h2><p>Popular pages, traffic, locations, devices and recorded events.</p></div>
        <div className="a-grid a-grid--2">
          <Report title="Most visited pages" description="Views by page, including blogs." rows={data?.pages} unit="Views" waiting={!available} />
          <Report title="Traffic sources" description="Sessions by channel." rows={data?.channels} unit="Sessions" waiting={!available} />
          <Report title="Visitor locations" description="Approximate country, region and city." rows={data?.locations} unit="Users" waiting={!available} />
          <Report title="Devices" description="Sessions by device type." rows={data?.devices} unit="Sessions" waiting={!available} />
          <Report title="Website events" description="Events recorded by GA4. Form interactions are not necessarily completed enquiries." rows={data?.events} unit="Events" waiting={!available} />
        </div>
      </section>
      <p className="a-muted"><Globe size={14} aria-hidden="true" /> <MonitorSmartphone size={14} aria-hidden="true" /> <MousePointerClick size={14} aria-hidden="true" /> Measurement ID: G-51HWYNL4Y2</p>
    </div>
  );
}

