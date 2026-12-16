"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BarChart3, ExternalLink, FileText, Image as ImageIcon, IndianRupee, Inbox, LayoutDashboard, LogOut, Menu, UserCog, Users, X } from "lucide-react";
import { SECTIONS, roleLabel, type Role, type SectionKey } from "@/lib/admin/roles";

const ICONS: Record<SectionKey, ReactNode> = {
  dashboard: <LayoutDashboard aria-hidden="true" />,
  analytics: <BarChart3 aria-hidden="true" />,
  leads: <Inbox aria-hidden="true" />,
  blog: <FileText aria-hidden="true" />,
  media: <ImageIcon aria-hidden="true" />,
  "ad-spend": <IndianRupee aria-hidden="true" />,
  team: <Users aria-hidden="true" />,
  account: <UserCog aria-hidden="true" />,
};

/** The admin frame: sidebar (a drawer on small screens) with the sections this person's role can open. */
export function Shell({ staff, signOut, siteUrl, children }: { staff: { name: string; email: string; role: Role }; signOut: () => Promise<void>; siteUrl: string; children: ReactNode }) {
  const path = usePathname().replace(/^\/admin(?=\/|$)/, "") || "/";
  const [open, setOpen] = useState(false);
  const sections = SECTIONS.filter((s) => (s.roles as readonly Role[]).includes(staff.role));
  const active = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  const initials = staff.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className={open ? "a-shell is-open" : "a-shell"}>
      <header className="a-topbar">
        <button className="a-icon-btn" type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Menu aria-hidden="true" />
        </button>
        <img src="/assets/img/footer-logo.webp" alt="ASET College" width={92} height={31} />
      </header>
      {open && <div className="a-scrim" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside className="a-side" aria-label="Admin navigation">
        <div className="a-row" style={{ justifyContent: "space-between" }}>
          <Link className="a-brand" href="/">
            <img src="/assets/img/footer-logo.webp" alt="ASET College" width={108} height={36} />
            <span>Admin</span>
          </Link>
          {open && (
            <button className="a-icon-btn" type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
              <X aria-hidden="true" />
            </button>
          )}
        </div>
        <nav className="a-nav">
          {sections.map((s) => (
            <Link key={s.key} href={s.href} aria-current={active(s.href) ? "page" : undefined} onClick={() => setOpen(false)}>
              {ICONS[s.key]}
              {s.label}
            </Link>
          ))}
        </nav>
        <div className="a-side__foot">
          <a className="a-view-site" href={siteUrl} target="_blank" rel="noopener">
            <ExternalLink size={14} aria-hidden="true" />
            View website
          </a>
          <div className="a-user">
            <span className="a-avatar" aria-hidden="true">
              {initials}
            </span>
            <div style={{ minWidth: 0 }}>
              <div className="a-user__name">{staff.name}</div>
              <div className="a-user__role">{roleLabel(staff.role)}</div>
            </div>
          </div>
          <form action={signOut}>
            <button className="a-btn a-btn--ghost a-btn--sm a-signout" type="submit">
              <LogOut aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="a-main" id="main">
        {children}
      </main>
    </div>
  );
}
