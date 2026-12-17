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
  const showLocation = !(pathname?.endsWith("-coimbatore") ?? false);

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
          <p className="footer-credit" data-fa="right">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M 9.019 0.816 C 9.108 0.343 9.521 0 10.002 0 C 10.484 0 10.897 0.343 10.985 0.816 L 12.036 6.374 C 12.189 7.183 12.822 7.816 13.63 7.968 L 19.188 9.019 C 19.662 9.108 20.005 9.521 20.005 10.002 C 20.005 10.484 19.662 10.897 19.188 10.985 L 13.63 12.036 C 12.822 12.189 12.189 12.822 12.036 13.63 L 10.985 19.188 C 10.897 19.662 10.484 20.005 10.002 20.005 C 9.521 20.005 9.108 19.662 9.019 19.188 L 7.968 13.63 C 7.816 12.822 7.183 12.189 6.374 12.036 L 0.816 10.985 C 0.343 10.897 0 10.484 0 10.002 C 0 9.521 0.343 9.108 0.816 9.019 L 6.374 7.968 C 7.183 7.816 7.816 7.183 7.968 6.374 Z"
                transform="translate(1.998 1.998)"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {site.credit}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 0 0 L 0 12" transform="translate(12 6)" />
                <path d="M 10.392 0 L 0 6" transform="translate(6.804 9)" />
                <path d="M 0 0 L 10.392 6" transform="translate(6.804 9)" />
              </g>
            </svg>
          </p>
        </div>
      </div>
      <FooterMotion />
    </footer>
  );
}
