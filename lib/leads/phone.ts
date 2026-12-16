/**
 * Phone numbers on enquiries. They are stored as typed digits with a leading + and country code when we can tell
 * it (+919159499973), so the same person is recognised across forms and Call and WhatsApp links work.
 */

/** "+91 91594 99973", "091594 99973" or "9159499973" → "+919159499973"; other countries keep their own code. */
export function normalisePhone(raw: string | null | undefined): string | null {
  const s = (raw ?? "").trim();
  if (!s) return null;
  let d = s.replace(/\D/g, "");
  if (s.startsWith("+")) return d.length >= 7 && d.length <= 15 ? `+${d}` : s.slice(0, 20);
  if (d.startsWith("00")) return d.length >= 9 ? `+${d.slice(2)}` : s.slice(0, 20);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length === 10 && /^[6-9]/.test(d)) return `+91${d}`;
  if (d.length === 12 && d.startsWith("91")) return `+${d}`;
  return d.length >= 7 && d.length <= 15 ? d : s.slice(0, 20);
}

/** For reading: "+91 91594 99973"; anything else as stored. */
export function displayPhone(p: string | null | undefined): string {
  if (!p) return "";
  const m = /^\+91(\d{5})(\d{5})$/.exec(p);
  return m ? `+91 ${m[1]} ${m[2]}` : p;
}

/** The wa.me address for a number (Indian numbers without a code get +91), or null if it can't be one. */
export function whatsappLink(p: string | null | undefined): string | null {
  const n = normalisePhone(p);
  if (!n) return null;
  const d = n.replace(/\D/g, "");
  return d.length >= 10 ? `https://wa.me/${d}` : null;
}

/** A tel: link. */
export const telLink = (p: string | null | undefined) => (p ? `tel:${normalisePhone(p)?.replace(/[^\d+]/g, "") ?? p}` : null);
