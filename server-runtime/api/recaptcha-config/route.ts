export const dynamic = "force-dynamic";

export function GET() {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim();
  if (!siteKey) {
    return Response.json(
      { ok: false, message: "reCAPTCHA is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  }

  return Response.json(
    { ok: true, siteKey },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
