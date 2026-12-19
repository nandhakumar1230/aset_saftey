"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FooterMotion } from "./FooterMotion";
import { DEPARTMENTS, JOURNAL } from "@/lib/courses";
import { site } from "@/lib/site";

// "Explore" links the main sections; the Departments column the course pages.
const EXPLORE: { label: string; href: string; external?: boolean }[] = [
  { label: "About ASET", href: "/about" },
  { label: "Admission", href: "/admission" },
  { label: "Student Life", href: "/student/events" },
  { label: "Placement", href: "/about/placement" },
  { label: "Blogs", href: "/blog" },
  { label: "Contact Us", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Journal", href: JOURNAL, external: true },
];
const CONNECT = [
  { label: "Instagram", href: site.social.instagram },
  { label: "X (Twitter)", href: site.social.x },
  { label: "Facebook", href: site.social.facebook },
  { label: "YouTube", href: site.social.youtube },
  { label: site.email, href: `mailto:${site.email}` },
];
const LOCATION = [{ label: "Coimbatore", href: "/bsc-aviation-training-coimbatore" }];

export function Footer() {
  const pathname = usePathname();
  const showLocation = !(pathname === "/coimbatore" || pathname === "/about/coimbatore" || (pathname?.endsWith("-coimbatore") ?? false));

  return (
    <footer className="site-footer">
      <div className="footer-blobs" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className={`footer-card${showLocation ? " footer-card--with-location" : ""}`}>
        <a className="footer-brand" href="#counselling" data-fa="left">
          <span className="footer-logo">
            <img src="/assets/img/footer-logo.webp" alt="" width={83} height={29} />
          </span>
          <p>
            {site.name} offers career-focused programmes in Aviation, Logistics &amp; Shipping, Fire &amp; Industrial
            Safety, Management Studies, Commerce and Hotel Management, with practical training, industry exposure and
            placement support, at campuses in Chennai and Coimbatore.
          </p>
          <span className="btn-talk">
            Let’s talk{" "}
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 11l6-6M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </a>
        <div className="footer-col footer-col--aset" data-fa="right">
          <h2 className="footer-col__title">Explore</h2>
          {EXPLORE.map((l) =>
            l.external ? (
              <a key={l.label} href={l.href} target="_blank" rel="noopener">
                {l.label}
              </a>
            ) : (
              <Link key={l.label} href={l.href} prefetch={false}>
                {l.label}
              </Link>
            ),
          )}
        </div>
        <div className="footer-col" data-fa="right">
          <h2 className="footer-col__title">Departments</h2>
          {/* Department pages prefetch on hover only: in view, each would pull in that page's artwork. */}
          {DEPARTMENTS.map((d) => (
            <Link key={d.href} href={d.href} prefetch={false}>
              {d.label}
            </Link>
          ))}
        </div>
        <div className="footer-col footer-col--connect" data-fa="right">
          <h2 className="footer-col__title">Connect</h2>
          {CONNECT.map((c) => (
            <a key={c.label} href={c.href} target={c.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener">
              {c.label}
            </a>
          ))}
        </div>
        {showLocation && (
          <div className="footer-col footer-col--location" data-fa="right">
            <h2 className="footer-col__title">Location</h2>
            {LOCATION.map((l) => (
              <Link key={l.href} href={l.href} prefetch={false}>
                {l.label}
              </Link>
            ))}
          </div>
        )}
        <div className="footer-rule" data-fa="rule" />
        <div className="footer-bottom">
          <p data-fa="left">
            © {site.year} {site.name}. All Rights Reserved.
          </p>
        </div>
      </div>
      <FooterMotion />
    </footer>
  );
}
