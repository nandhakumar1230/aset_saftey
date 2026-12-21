export function GET() {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  return Response.json({ siteKey: siteKey || null });
}
