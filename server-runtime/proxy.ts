import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/auth/jwt";
import { isDbConfigured } from "@/lib/db/env";

/**
 * Host routing for the admin. admin.asetcollege.ac.in (and admin.localhost for local testing) is rewritten to the
 * /admin pages and marked noindex; on every other host /admin doesn't exist (404), so the admin is only ever
 * reached on its own subdomain.
 *
 * On the admin host it also verifies the staff session (HTTP-only session cookie) and sends visitors without a session
 * to the sign-in page. That is only a first check: every admin page and action verifies the staff member and their
 * role itself (lib/admin/auth.ts).
 */
const PUBLIC_ADMIN = ["/login", "/forgot", "/auth/"];

export async function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const { pathname } = request.nextUrl;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  const isAdminHost = host.startsWith("admin.") || host === "aset-quantumxprojects-9770.vercel.app";
  if (isAdminHost) {
    if (pathname === "/robots.txt") {
      return new NextResponse("User-agent: *\nDisallow: /\n", {
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
    const target = request.nextUrl.clone();
    target.pathname = isAdminPath ? pathname : `/admin${pathname === "/" ? "" : pathname}`;
    const rewrite = () => {
      const r = NextResponse.rewrite(target, { request });
      r.headers.set("X-Robots-Tag", "noindex, nofollow");
      return r;
    };
    const response = rewrite();

    if (!isDbConfigured()) return response; // not set up yet: the admin pages explain that

    const token = request.cookies.get(AUTH_COOKIE)?.value;
    const session = token ? await verifySessionToken(token) : null;
    const signedIn = Boolean(session?.sub);
    const open = PUBLIC_ADMIN.some((p) => pathname === p || pathname.startsWith(p));
    if (!signedIn && !open) {
      const login = request.nextUrl.clone();
      login.pathname = "/login";
      login.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + request.nextUrl.search)}`;
      return NextResponse.redirect(login);
    }
    return response;
  }

  if (isAdminPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/404-not-found";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  // Pages only: not Next's own files, the public folder's assets, the API or files.
  matcher: ["/((?!_next/|api/|assets/|brochures/|fonts/|files/|icon|apple-icon|favicon).*)"],
};
