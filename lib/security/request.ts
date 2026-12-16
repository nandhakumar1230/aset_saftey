/** Browser-facing write endpoints only accept requests originating from their own host. */
export function sameOrigin(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site" || fetchSite === "same-site") return false;
  const supplied = request.headers.get("origin") || request.headers.get("referer");
  if (!supplied || supplied === "null") return false;
  try {
    const source = new URL(supplied);
    const target = new URL(request.url);
    // Next may use an internal hostname in request.url; Host is the browser-facing authority.
    const host = request.headers.get("host") ?? target.host;
    const forwardedProto = request.headers.get("x-forwarded-proto");
    const protocol = forwardedProto === "https" || forwardedProto === "http" ? `${forwardedProto}:` : target.protocol;
    return source.host.toLowerCase() === host.toLowerCase() && source.protocol === protocol;
  }
  catch { return false; }
}

/** Do not put form fields, credentials, addresses or tokens in security logs. */
export function rejectCrossOrigin(request: Request, route: string): Response | null {
  if (sameOrigin(request)) return null;
  console.warn(`[security] rejected cross-origin or unverifiable submission: ${route}`);
  return Response.json({ ok: false, error: "Request origin not allowed" }, { status: 403, headers: { "Cache-Control": "no-store" } });
}
