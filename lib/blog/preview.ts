import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/*
 * Preview links for unpublished articles. The admin lives on its own subdomain, so its sign-in cookie never
 * reaches the public site; instead the admin (after checking the staff member) hands out a link signed with the
 * server's secret, valid for a day. The public preview page checks the signature before reading the draft.
 */

const SECRET = process.env.SUPABASE_SECRET_KEY ?? "";
const DAY = 24 * 60 * 60;

const sign = (id: string, exp: number) => createHmac("sha256", `blog-preview:${SECRET}`).update(`${id}.${exp}`).digest("base64url");

/** The preview address for a post (relative to the public site). */
export function previewPath(id: string) {
  const exp = Math.floor(Date.now() / 1000) + DAY;
  return `/blog/preview/${id}?exp=${exp}&sig=${sign(id, exp)}`;
}

export function verifyPreview(id: string, exp: string | undefined, sig: string | undefined) {
  if (!SECRET || !exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now() / 1000) return false;
  const want = Buffer.from(sign(id, Number(exp)));
  const got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got);
}
