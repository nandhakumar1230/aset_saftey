#!/usr/bin/env node
/*
 * Local test data for the admin dashboard: ~90 days of realistic visits, page views, clicks, downloads,
 * enquiries (with form_submit events) and ad spend in MySQL.
 *
 *   node scripts/seed-analytics.mjs           # replace the seeded data (keeps everything else)
 *   node scripts/seed-analytics.mjs --clear   # only remove the seeded data
 */
import { createConnection } from "mysql2/promise";

const host = process.env.DB_HOST || "localhost";
const port = Number(process.env.DB_PORT || 3306);
const user = process.env.DB_USER || "root";
const password = process.env.DB_PASSWORD || "";
const database = process.env.DB_NAME || "aset_college";
const dbUrl = process.env.DATABASE_URL;

const conn = await createConnection(dbUrl || { host, port, user, password, database });

async function clear() {
  await conn.execute("DELETE FROM leads WHERE JSON_EXTRACT(data, '$.seed') = true");
  await conn.execute("DELETE FROM ad_spend WHERE notes = 'seed'");
  await conn.execute("DELETE FROM visitors WHERE id LIKE '5eed%'");
}

if (process.argv.includes("--clear")) {
  await clear();
  console.log("Removed the seeded analytics data.");
  await conn.end();
  process.exit(0);
}

await clear();

let seed = 20261031;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const weighted = (pairs) => {
  const total = pairs.reduce((s, [, w]) => s + w, 0);
  let r = rnd() * total;
  for (const [v, w] of pairs) if ((r -= w) <= 0) return v;
  return pairs[pairs.length - 1][0];
};
const hex = (n) => Array.from({ length: n }, () => Math.floor(rnd() * 16).toString(16)).join("");
const seedId = () => `5eed${hex(4)}-${hex(4)}-4${hex(3)}-${pick(["8", "9", "a", "b"])}${hex(3)}-${hex(12)}`;

const DEPTS = ["aviation", "logistics", "fire-safety", "management", "commerce", "hotel-management"];
const DEPT_W = [["aviation", 34], ["logistics", 18], ["fire-safety", 16], ["management", 12], ["commerce", 11], ["hotel-management", 9]];
const OTHER_PAGES = [["/", 40], ["/admission", 10], ["/admission/apply", 6], ["/admission/fee-payment", 4], ["/admission/requirements", 4], ["/about", 6], ["/about/campuses", 4], ["/contact", 6], ["/placement/internships", 3], ["/student/news", 3], ["/blog", 3], ["/blog/cabin-crew-career-guide", 2], ["/blog/fire-safety-officer-salary-india", 2]];

const SOURCES = [
  { w: 36, channel: "Organic Search", source: () => weighted([["google.com", 80], ["google.co.in", 12], ["bing.com", 6], ["duckduckgo.com", 2]]), ref: (s) => `https://www.${s}/` },
  { w: 22, channel: "Direct", source: () => "(direct)" },
  { w: 11, channel: "Paid Search", source: () => "google", medium: "cpc", campaign: () => weighted([["admissions-2026-search", 70], ["fire-safety-leads", 30]]) },
  { w: 12, channel: "Social", source: () => weighted([["instagram.com", 45], ["facebook.com", 25], ["youtube.com", 20], ["linkedin.com", 10]]), ref: (s) => `https://${s}/` },
  { w: 9, channel: "Paid Social", source: () => weighted([["instagram", 60], ["facebook", 40]]), medium: "paid_social", campaign: () => weighted([["aviation-reels-oct", 55], ["open-day-nov", 45]]) },
  { w: 6, channel: "Referral", source: () => weighted([["shiksha.com", 40], ["collegedunia.com", 30], ["careers360.com", 20], ["justdial.com", 10]]), ref: (s) => `https://www.${s}/colleges/aset` },
  { w: 2, channel: "Email", source: () => "newsletter", medium: "email", campaign: () => "open-day-nov" },
  { w: 2, channel: "Other", source: () => "poster", medium: "qr", campaign: () => "campus-qr" },
];
const PLACES = [
  ["IN", "TN", "Chennai", 30], ["IN", "TN", "Coimbatore", 22], ["IN", "TN", "Madurai", 6], ["IN", "TN", "Tiruchirappalli", 5], ["IN", "TN", "Salem", 4],
  ["IN", "TN", "Tiruppur", 3], ["IN", "KL", "Kochi", 6], ["IN", "KL", "Thiruvananthapuram", 3], ["IN", "KA", "Bengaluru", 7], ["IN", "AP", "Tirupati", 2],
  ["IN", "TG", "Hyderabad", 3], ["IN", "PY", "Puducherry", 2], ["IN", "MH", "Mumbai", 2], ["AE", "DU", "Dubai", 2], ["SG", null, "Singapore", 1], ["LK", "1", "Colombo", 1],
];
const DEVICES = [
  [{ device: "Mobile", os: "Android", browser: "Chrome" }, 52], [{ device: "Mobile", os: "iOS", browser: "Safari" }, 13], [{ device: "Mobile", os: "Android", browser: "Samsung Internet" }, 5],
  [{ device: "Mobile", os: "Android", browser: "In-app (Meta)" }, 4], [{ device: "Desktop", os: "Windows", browser: "Chrome" }, 15], [{ device: "Desktop", os: "Windows", browser: "Edge" }, 3],
  [{ device: "Desktop", os: "macOS", browser: "Safari" }, 3], [{ device: "Desktop", os: "macOS", browser: "Chrome" }, 1], [{ device: "Tablet", os: "Android", browser: "Chrome" }, 2], [{ device: "Tablet", os: "iOS", browser: "Safari" }, 2],
];
const FIRST = ["Arun", "Divya", "Karthik", "Priya", "Vignesh", "Swetha", "Mohamed", "Keerthana", "Rahul", "Nivetha", "Sanjay", "Harini", "Ajay", "Fathima", "Gokul", "Deepika", "Surya", "Aishwarya", "Naveen", "Lakshmi"];
const LAST = ["Kumar", "R", "S", "Raj", "Krishnan", "M", "Babu", "Selvam", "Narayanan", "Ali", "Pandian", "V"];
const COURSE = { aviation: "B.Sc Aviation", logistics: "BBA Logistics", "fire-safety": "Diploma in Fire & Safety", management: "MBA", commerce: "B.Com (CA)", "hotel-management": "B.Sc Hotel Management" };

const DAYS = 90;
const now = Date.now();
const visitors = [];
const sessions = [];
const events = [];
const leads = [];
const pool = [];

for (let d = DAYS - 1; d >= 0; d--) {
  const day = new Date(now - d * 86_400_000);
  const dow = new Date(day.getTime() + 330 * 60_000).getUTCDay();
  const trend = 1 + ((DAYS - d) / DAYS) * 0.6;
  const n = Math.round((dow === 0 ? 38 : dow === 6 ? 48 : 62) * trend * (0.8 + rnd() * 0.4));
  for (let i = 0; i < n; i++) {
    const hourIst = weighted([[7, 2], [9, 6], [10, 8], [11, 8], [12, 7], [13, 6], [14, 6], [15, 6], [16, 7], [17, 7], [18, 8], [19, 9], [20, 9], [21, 7], [22, 4], [23, 2]]);
    const start = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hourIst, Math.floor(rnd() * 60), Math.floor(rnd() * 60)) - 330 * 60_000);
    if (start.getTime() > now) continue;

    let v;
    const returning = pool.length > 50 && rnd() < 0.28;
    if (returning) v = pick(pool);
    else {
      v = { id: seedId(), first_seen_at: start.toISOString(), last_seen_at: start.toISOString(), sessions: 0, place: weighted(PLACES.map((p) => [p, p[3]])), dev: weighted(DEVICES) };
      visitors.push(v);
      pool.push(v);
    }
    const src = weighted(SOURCES.map((s) => [s, s.w]));
    const source = src.source();
    const campaign = src.campaign?.() ?? null;
    const interest = weighted(DEPT_W);
    const landing = campaign || rnd() < 0.45 ? `/${interest}` : weighted(OTHER_PAGES);

    const sid = seedId();
    const s = {
      id: sid, visitor_id: v.id, started_at: start.toISOString(), is_new_visitor: !returning && v.sessions === 0 ? 1 : 0,
      landing_page: landing, referrer: src.ref ? src.ref(source) : null, referrer_host: src.ref ? source : null,
      channel: src.channel, source, medium: src.medium ?? null, campaign,
      term: null, content: null, ...v.dev, country: v.place[0], region: v.place[1], city: v.place[2], pageviews: 0, engaged_ms: 0,
    };
    v.sessions++;
    v.last_seen_at = start.toISOString();

    const views = weighted([[1, 34], [2, 24], [3, 17], [4, 11], [5, 7], [6, 4], [8, 3]]);
    let t = start.getTime();
    let path = landing;
    const ev = (type, name, p, extra = {}) =>
      events.push({ at: new Date(t).toISOString(), visitor_id: v.id, session_id: sid, type, name, path: p, department: DEPTS.find((x) => p === `/${x}` || p.startsWith(`/${x}/`)) ?? null, label: null, meta: JSON.stringify({ seed: true, ...extra }) });
    for (let k = 0; k < views; k++) {
      if (k > 0) {
        t += (10 + rnd() * 140) * 1000;
        path = rnd() < 0.5 ? `/${rnd() < 0.7 ? interest : pick(DEPTS)}` : weighted(OTHER_PAGES);
      }
      ev("pageview", null, path);
      s.pageviews++;
      const dept = DEPTS.find((x) => path === `/${x}`);
      if (dept && rnd() < 0.07) ev("download", "brochure", path, { label: `aset-${dept}.pdf`, department: dept });
      if (rnd() < 0.05) ev("click", "enquire", path, { label: pick(["Apply Now", "Enquire Now", "Get Free Counselling", "Talk to us"]) });
      if (rnd() < 0.025) ev("click", "phone", path, { label: "+919159499975" });
      if (rnd() < 0.035) ev("click", "whatsapp", path, { label: "WhatsApp" });
      if (rnd() < 0.004) ev("click", "email", path, { label: "info@asetcollege.ac.in" });
    }
    s.exit_page = path;
    s.engaged_ms = Math.round(views * (8000 + rnd() * 70000) * (s.device === "Desktop" ? 1.3 : 1));
    s.last_seen_at = new Date(t + 20_000).toISOString();

    const rate = (src.channel.startsWith("Paid") ? 0.075 : src.channel === "Direct" ? 0.04 : 0.03) * (views > 2 ? 1.6 : 1);
    if (rnd() < rate) {
      t += 60_000;
      const form = weighted([["counselling", 62], ["apply", 22], ["contact", 12], ["registration", 4]]);
      const ageDays = d;
      const spam = rnd() < 0.03;
      const status = spam
        ? "spam"
        : ageDays < 2
          ? weighted([["new", 85], ["contacted", 15]])
          : ageDays < 14
            ? weighted([["new", 30], ["contacted", 35], ["qualified", 20], ["not_interested", 10], ["admitted", 5]])
            : weighted([["new", 8], ["contacted", 22], ["qualified", 25], ["not_interested", 20], ["admitted", 25]]);
      const name = `${pick(FIRST)} ${pick(LAST)}`;
      const dept = rnd() < 0.85 ? interest : null;
      leads.push({
        id: crypto.randomUUID(),
        created_at: new Date(t).toISOString(), form, name, email: `${name.toLowerCase().replace(/\W+/g, ".")}@example.com`, phone: `9${hex(9).replace(/[a-f]/g, () => String(Math.floor(rnd() * 10)))}`,
        course: dept ? COURSE[dept] : null, department: dept, campus: rnd() < 0.55 ? "Chennai" : "Coimbatore", message: null,
        data: JSON.stringify({ seed: true }), files: JSON.stringify([]), status, status_changed_at: status === "new" ? null : new Date(t + 86_400_000).toISOString(),
        visitor_id: v.id, session_id: sid, channel: s.channel, source: s.source, medium: s.medium, campaign: s.campaign, referrer: s.referrer,
        landing_page: s.landing_page, page: path, device: s.device, country: s.country, region: s.region, city: s.city,
      });
      if (!spam) ev("form_submit", form, path, { department: dept });
    }
    sessions.push(s);
  }
}

const spend = [];
const monthStart = (offset) => {
  const d = new Date(now + 330 * 60_000);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 1));
};
const iso = (d) => d.toISOString().slice(0, 10);
for (let m = -3; m <= 0; m++) {
  const a = monthStart(m);
  const b = new Date(monthStart(m + 1).getTime() - 86_400_000);
  for (const [channel, campaign, amount] of [["Paid Search", "admissions-2026-search", 42000], ["Paid Search", "fire-safety-leads", 15000], ["Paid Social", "aviation-reels-oct", 26000], ["Paid Social", "open-day-nov", 18000]]) {
    spend.push({ id: crypto.randomUUID(), period_start: iso(a), period_end: iso(b), channel, campaign, amount: Math.round(amount * (0.85 + rnd() * 0.3)), notes: "seed", created_at: new Date().toISOString() });
  }
}

console.log("Writing to MySQL...");
for (const v of visitors) {
  await conn.execute("INSERT INTO visitors (id, first_seen_at, last_seen_at, first_channel, first_source, sessions) VALUES (?, ?, ?, ?, ?, ?)", [v.id, v.first_seen_at, v.last_seen_at, v.first_channel, v.first_source, v.sessions]);
}
for (const s of sessions) {
  await conn.execute(
    `INSERT INTO sessions (id, visitor_id, started_at, last_seen_at, is_new_visitor, landing_page, exit_page, referrer, referrer_host, channel, source, medium, campaign, term, content, device, browser, os, country, region, city, pageviews, engaged_ms)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [s.id, s.visitor_id, s.started_at, s.last_seen_at, s.is_new_visitor, s.landing_page, s.exit_page, s.referrer, s.referrer_host, s.channel, s.source, s.medium, s.campaign, s.term, s.content, s.device, s.browser, s.os, s.country, s.region, s.city, s.pageviews, s.engaged_ms],
  );
}
for (const ev of events) {
  await conn.execute(
    "INSERT INTO events (at, visitor_id, session_id, type, name, path, department, label, meta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [ev.at, ev.visitor_id, ev.session_id, ev.type, ev.name, ev.path, ev.department, ev.label, ev.meta],
  );
}
for (const l of leads) {
  await conn.execute(
    `INSERT INTO leads (id, created_at, form, name, email, phone, course, department, campus, message, data, files, status, status_changed_at, visitor_id, session_id, channel, source, medium, campaign, referrer, landing_page, page, device, country, region, city)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [l.id, l.created_at, l.form, l.name, l.email, l.phone, l.course, l.department, l.campus, l.message, l.data, l.files, l.status, l.status_changed_at, l.visitor_id, l.session_id, l.channel, l.source, l.medium, l.campaign, l.referrer, l.landing_page, l.page, l.device, l.country, l.region, l.city],
  );
}
for (const sp of spend) {
  await conn.execute(
    "INSERT INTO ad_spend (id, period_start, period_end, channel, campaign, amount, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [sp.id, sp.period_start, sp.period_end, sp.channel, sp.campaign, sp.amount, sp.notes, sp.created_at],
  );
}

console.log(`Seeded ${visitors.length} visitors, ${sessions.length} sessions, ${events.length} events, ${leads.length} enquiries, ${spend.length} ad spend entries (last ${DAYS} days).`);
await conn.end();
