"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/*
 * The dashboard's interactive charts (recharts). Every chart has a tooltip and a text label for screen readers;
 * the numbers behind each are also in the tables on the page. Colours follow the admin tokens (admin.css).
 */
const C = { blue: "#2563eb", red: "#d71920", green: "#15803d", amber: "#b45309", violet: "#6d28d9", gray: "#9ca3af", teal: "#0f766e", pink: "#be185d" };
export const PALETTE = [C.blue, C.red, C.green, C.amber, C.violet, C.teal, C.pink, C.gray];
const AXIS = { fontSize: 12, fill: "#6b7280" };
const nf = (n: number) => n.toLocaleString("en-IN");
const tooltipStyle = { borderRadius: 10, border: "1px solid #e5e7eb", boxShadow: "0 12px 32px -12px rgba(16,24,40,.18)", fontSize: 13 };

const label = (bucket: string, grain: "day" | "month", long = false) => {
  const d = new Date(`${bucket}T00:00:00Z`);
  return grain === "month"
    ? d.toLocaleDateString("en-IN", { month: long ? "long" : "short", year: "numeric", timeZone: "UTC" })
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(long && { weekday: "short", year: "numeric" }), timeZone: "UTC" });
};

type Point = { bucket: string; visitors: number; sessions: number; enquiries: number };

/** Unique visitors vs sessions (visits) over the period. */
export function TrafficTrend({ data, grain }: { data: Point[]; grain: "day" | "month" }) {
  return (
    <div className="a-chart" role="img" aria-label="Line chart of unique visitors and sessions over the period">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="gSessions" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C.blue} stopOpacity={0.18} />
              <stop offset="100%" stopColor={C.blue} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#eef0f3" vertical={false} />
          <XAxis dataKey="bucket" tickFormatter={(b: string) => label(b, grain)} tick={AXIS} tickLine={false} axisLine={false} minTickGap={24} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} tickFormatter={nf} width={48} />
          <Tooltip contentStyle={tooltipStyle} labelFormatter={(b) => label(String(b), grain, true)} formatter={(v, n) => [nf(Number(v)), n]} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
          <Area type="monotone" dataKey="sessions" name="Sessions (visits)" stroke={C.blue} strokeWidth={2} fill="url(#gSessions)" />
          <Area type="monotone" dataKey="visitors" name="Unique visitors" stroke={C.red} strokeWidth={2} fill="none" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Enquiries submitted per day or month. */
export function EnquiryTrend({ data, grain }: { data: Point[]; grain: "day" | "month" }) {
  return (
    <div className="a-chart" role="img" aria-label="Bar chart of enquiries submitted over the period">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="#eef0f3" vertical={false} />
          <XAxis dataKey="bucket" tickFormatter={(b: string) => label(b, grain)} tick={AXIS} tickLine={false} axisLine={false} minTickGap={24} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} tickFormatter={nf} width={48} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#f3f4f6" }} labelFormatter={(b) => label(String(b), grain, true)} formatter={(v) => [nf(Number(v)), "Enquiries submitted"]} />
          <Bar dataKey="enquiries" name="Enquiries submitted" fill={C.green} radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** A share-of-total donut with its legend (sources, devices, new vs returning). */
export function Donut({ data, unit, title }: { data: { name: string; value: number }[]; unit: string; title: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="a-donut">
      <div className="a-chart a-chart--donut" role="img" aria-label={`${title}: ${data.map((d) => `${d.name} ${d.value}`).join(", ")}`}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="96%" paddingAngle={1.5} stroke="none" isAnimationActive={false}>
              {data.map((d, i) => (
                <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => [`${nf(Number(v))} ${unit} (${total ? Math.round((Number(v) / total) * 100) : 0}%)`, n]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="a-legend">
        {data.map((d, i) => (
          <li key={d.name}>
            <span className="a-legend__dot" style={{ background: PALETTE[i % PALETTE.length] }} />
            <span className="a-legend__name">{d.name}</span>
            <span className="a-legend__val">{nf(d.value)}</span>
            <span className="a-legend__pct">{total ? `${((d.value / total) * 100).toFixed(1)}%` : "–"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Course-wise unique visitors and enquiries, side by side. */
export function CourseBars({ data }: { data: { name: string; visitors: number; enquiries: number }[] }) {
  return (
    <div className="a-chart a-chart--tall" role="img" aria-label="Bar chart of unique visitors and enquiries for each course department">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, bottom: 0, left: 0 }} barGap={2}>
          <CartesianGrid stroke="#eef0f3" horizontal={false} />
          <XAxis xAxisId="v" type="number" orientation="bottom" tick={AXIS} tickLine={false} axisLine={false} tickFormatter={nf} allowDecimals={false} />
          <XAxis xAxisId="e" type="number" orientation="top" tick={{ ...AXIS, fill: C.green }} tickLine={false} axisLine={false} tickFormatter={nf} allowDecimals={false} />
          <YAxis type="category" dataKey="name" tick={{ ...AXIS, fill: "#374151" }} tickLine={false} axisLine={false} width={112} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#f3f4f6" }} formatter={(v, n) => [nf(Number(v)), n]} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
          <Bar xAxisId="v" dataKey="visitors" name="Unique visitors" fill={C.blue} radius={[0, 4, 4, 0]} maxBarSize={14} />
          <Bar xAxisId="e" dataKey="enquiries" name="Enquiries submitted" fill={C.green} radius={[0, 4, 4, 0]} maxBarSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
