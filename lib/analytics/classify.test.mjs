// Unit tests for lib/analytics/classify.ts. Run: node --test lib/analytics/
import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyTraffic, departmentOf, isBot, parseUserAgent } from "./classify.ts";

const site = "asetcollege.ac.in";
const ch = (a) => classifyTraffic({ siteHost: site, ...a });

test("direct: no referrer, no UTM", () => {
  assert.deepEqual(ch({}), { channel: "Direct", source: "(direct)", medium: null, referrerHost: null });
});

test("own site as referrer counts as direct", () => {
  assert.equal(ch({ referrer: "https://www.asetcollege.ac.in/aviation" }).channel, "Direct");
  assert.equal(ch({ referrer: "https://admin.asetcollege.ac.in/" }).channel, "Direct");
});

test("organic search by referrer host", () => {
  for (const r of ["https://www.google.com/", "https://www.google.co.in/", "https://bing.com/search?q=x", "https://duckduckgo.com/", "https://search.yahoo.com/"]) {
    assert.equal(ch({ referrer: r }).channel, "Organic Search", r);
  }
  assert.equal(ch({ referrer: "https://www.google.co.in/" }).source, "google.co.in");
});

test("paid search: gclid, or cpc/ppc/paid medium", () => {
  assert.deepEqual(ch({ gclid: "abc", referrer: "https://www.google.com/" }).channel, "Paid Search");
  assert.equal(ch({ gclid: "abc" }).source, "google");
  assert.equal(ch({ utm_source: "google", utm_medium: "cpc" }).channel, "Paid Search");
  assert.equal(ch({ utm_source: "bing", utm_medium: "ppc" }).channel, "Paid Search");
  assert.equal(ch({ utm_source: "google", utm_medium: "paid" }).channel, "Paid Search");
});

test("social by referrer and source", () => {
  for (const r of ["https://m.facebook.com/", "https://l.instagram.com/", "https://www.linkedin.com/feed/", "https://www.youtube.com/", "https://t.co/abc", "https://x.com/aset", "https://lnkd.in/x"]) {
    assert.equal(ch({ referrer: r }).channel, "Social", r);
  }
  assert.equal(ch({ utm_source: "instagram", utm_medium: "social" }).channel, "Social");
  assert.equal(ch({ utm_source: "whatsapp" }).channel, "Social");
});

test("paid social: paid medium on social, or fbclid with UTM", () => {
  assert.equal(ch({ utm_source: "facebook", utm_medium: "cpc" }).channel, "Paid Social");
  assert.equal(ch({ utm_source: "instagram", utm_medium: "paid_social" }).channel, "Paid Social");
  assert.equal(ch({ utm_source: "meta", utm_medium: "paid-social" }).channel, "Paid Social");
  assert.equal(ch({ fbclid: "x", utm_source: "fb" }).channel, "Paid Social");
  // fbclid alone (an organic share on Facebook) is social, not paid.
  assert.deepEqual(ch({ fbclid: "x" }).channel, "Social");
  assert.equal(ch({ fbclid: "x" }).source, "facebook");
});

test("email", () => {
  assert.equal(ch({ utm_source: "mailchimp", utm_medium: "email" }).channel, "Email");
  assert.equal(ch({ referrer: "https://mail.google.com/" }).channel, "Email");
  assert.equal(ch({ utm_source: "newsletter" }).channel, "Email");
});

test("referral and other", () => {
  const r = ch({ referrer: "https://www.shiksha.com/college/aset" });
  assert.equal(r.channel, "Referral");
  assert.equal(r.source, "shiksha.com");
  assert.equal(ch({ utm_source: "partner", utm_medium: "referral" }).channel, "Referral");
  assert.equal(ch({ utm_source: "poster", utm_medium: "qr" }).channel, "Other");
  assert.equal(ch({ utm_source: "partner", utm_medium: "display" }).channel, "Other");
});

test("utm_source wins over referrer host as source", () => {
  assert.equal(ch({ referrer: "https://www.google.com/", utm_source: "Newsletter-Oct" }).source, "newsletter-oct");
});

test("bad referrer is ignored", () => {
  assert.equal(ch({ referrer: "not a url" }).channel, "Direct");
});

test("department from path", () => {
  assert.equal(departmentOf("/aviation"), "aviation");
  assert.equal(departmentOf("/fire-safety/bsc?x=1"), "fire-safety");
  assert.equal(departmentOf("/hotel-management#faq"), "hotel-management");
  assert.equal(departmentOf("/"), null);
  assert.equal(departmentOf("/admission/apply"), null);
  assert.equal(departmentOf("/aviationx"), null);
});

test("bots", () => {
  assert.equal(isBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), true);
  assert.equal(isBot("facebookexternalhit/1.1"), true);
  assert.equal(isBot("curl/8.4.0"), true);
  assert.equal(isBot("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0 Safari/537.36"), true);
  assert.equal(isBot(""), true);
  assert.equal(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1"), false);
});

test("user agents", () => {
  assert.deepEqual(parseUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1"), { device: "Mobile", browser: "Safari", os: "iOS" });
  assert.deepEqual(parseUserAgent("Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36"), { device: "Mobile", browser: "Chrome", os: "Android" });
  assert.deepEqual(parseUserAgent("Mozilla/5.0 (Linux; Android 13; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"), { device: "Tablet", browser: "Chrome", os: "Android" });
  assert.deepEqual(parseUserAgent("Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/124.0 Mobile/15E148 Safari/604.1"), { device: "Tablet", browser: "Chrome", os: "iOS" });
  assert.deepEqual(parseUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 Edg/124.0"), { device: "Desktop", browser: "Edge", os: "Windows" });
  assert.deepEqual(parseUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15"), { device: "Desktop", browser: "Safari", os: "macOS" });
  assert.deepEqual(parseUserAgent("Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:125.0) Gecko/20100101 Firefox/125.0"), { device: "Desktop", browser: "Firefox", os: "Linux" });
  assert.equal(parseUserAgent("Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/24.0 Chrome/117.0 Mobile Safari/537.36").browser, "Samsung Internet");
  assert.equal(parseUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0").browser, "In-app (Meta)");
});
