import type { Metadata } from "next";
import "./admin.css";

// The admin is served on admin.asetcollege.ac.in (proxy.ts rewrites that host to /admin) and is never indexed.
export const metadata: Metadata = {
  title: { default: "ASET Admin", template: "%s | ASET Admin" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

/** Root layout for the admin: none of the public site's header, footer, chat or effects. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en">
      <body className="adm">{children}</body>
    </html>
  );
}
