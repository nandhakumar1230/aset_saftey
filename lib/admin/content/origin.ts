import "server-only";
import { headers } from "next/headers";
import { SITE_URL } from "@/lib/site";

/**
 * The public site's address as seen from the admin: admin.asetcollege.ac.in → asetcollege.ac.in (and
 * admin.localhost:3131 → localhost:3131 when testing), so "View" and "Preview" links open the right site.
 */
export async function publicOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  if (!host.startsWith("admin.")) return SITE_URL;
  const proto = h.get("x-forwarded-proto") ?? (/^admin\.localhost(:\d+)?$/.test(host) ? "http" : "https");
  return `${proto}://${host.slice("admin.".length)}`;
}
