"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { ABOUT, ADMISSION, DEPARTMENTS, PLACEMENT, STUDENT } from "@/lib/courses";
import { DEPARTMENT_NAV } from "@/lib/courses/department-nav";
import { site } from "@/lib/site";

// About, Admission, Departments, Student and Placement open menus (the last three after asetsafety.ac.in's
// menus); Blogs and Articles are pages; the red Contact button links to the contact page.
// On a course page, Departments links to the page's own programmes table.
type SubLink = { label: string; href: string; external?: boolean };
type DropLink = { label: string; href: string; external?: boolean; items?: SubLink[] };
type NavItem = { label: string; href: string; drop?: DropLink[]; external?: boolean };

const COURSE_PATHS = new Set(DEPARTMENTS.map((d) => d.href));
const ARTICLES: DropLink[] = [
  { label: "Why Do Flights Get Delayed?", href: "/articles/article-1" },
  { label: "Beyond the Cockpit", href: "/articles/article-2" },
  { label: "Airbus vs Boeing 2026", href: "/articles/article-3" },
  { label: "What Is a Black Box?", href: "/articles/article-4" },
  { label: "Aviation Courses After 12th", href: "/articles/article-5" },
  { label: "How Did a Boeing 777-300ER Land", href: "/articles/article-6" },
  { label: "Industrial Safety Site Visit Report", href: "/articles/article-7" },
];
const NAV = (onCourse: boolean): NavItem[] => [
  { label: "About", href: "/about", drop: ABOUT },
  { label: "Admission", href: "/admission", drop: ADMISSION },
  { label: "Departments", href: onCourse ? "#programmes" : "/#programmes", drop: DEPARTMENTS },
  { label: "Student", href: "/student/events", drop: STUDENT },
  { label: "Placement", href: "/about/placement", drop: PLACEMENT },
  { label: "Blogs", href: "/blog" },
  { label: "Articles", href: "#", drop: ARTICLES },
];

/** Hover text roll to a red copy (plain items and the phone number; dropdown parents don't roll). */
function Roll({ text }: { text: string }) {
  return (
    <span className="roll" data-text={text}>
      <span>{text}</span>
    </span>
  );
}

function Chevron() {
  return (
    <svg className="chev" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Header() {
  // The mobile panel remembers the path it was opened on, so navigating anywhere closes it.
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (o: boolean) => setOpenAt(o ? pathname : null);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Phones: the floating bar tucks away while scrolling down (so it doesn't cover the page) and comes back
  // when scrolling up or near the top.
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 809.98px)");
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (!phone.matches || y < 120) setTucked(false);
      else if (Math.abs(y - last) > 6) setTucked(y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    phone.addEventListener("change", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      phone.removeEventListener("change", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // In the open mobile panel, a dropdown parent toggles its sub-list.
  const onParentClick = (label: string) => (e: MouseEvent) => {
    if (!open) return;
    e.preventDefault();
    setExpanded((cur) => (cur === label ? null : label));
  };
  const close = () => setOpen(false);
  // A dropdown closes as soon as one of its links is chosen, even while the pointer is still over it; it can
  // open again once the pointer has left the item.
  const [shut, setShut] = useState<string | null>(null);
  const choose = (label: string) => () => {
    setShut(label);
    setExpanded(null);
    (document.activeElement as HTMLElement | null)?.blur();
    close();
  };
  const onCourse = COURSE_PATHS.has(pathname);
  const departmentNav = DEPARTMENT_NAV;
  const nav = NAV(onCourse);

  return (
    <header className={`site-nav${open ? " is-open" : ""}${tucked && !open ? " is-tucked" : ""}`} data-nav="">
      <nav className="nav-pill" aria-label="Primary">
        <Link className="nav-brand" href="/" aria-label={`${site.name} home`} onClick={close}>
          <img className="nav-logo" src="/assets/img/brand-logo.webp" alt="ASET College" width={99} height={33} />
        </Link>
        <span className="nav-live" aria-hidden="true" />
        <ul className="nav-links">
          {nav.map((item) =>
            item.drop ? (
              <li
                key={item.label}
                className={`nav-item has-drop${expanded === item.label ? " is-expanded" : ""}${shut === item.label ? " is-shut" : ""}`}
                onMouseLeave={() => shut === item.label && setShut(null)}
              >
                {item.href.startsWith("/") ? (
                  <Link className="nav-link" href={item.href} prefetch={false} onClick={onParentClick(item.label)}>
                    <span>{item.label}</span>
                    <Chevron />
                  </Link>
                ) : (
                  <a className="nav-link" href={item.href} onClick={onParentClick(item.label)}>
                    <span>{item.label}</span>
                    <Chevron />
                  </a>
                )}
                {item.label === "Departments" ? (
                  <div className="nav-drop has-submenus">
                    {departmentNav.map((dept) =>
                      dept.items ? (
                        <div className="nav-sub" key={dept.href}>
                          <Link className="nav-sub__link" href={dept.href} prefetch={false} onClick={choose(item.label)}>
                            {dept.label}
                            <Chevron />
                          </Link>
                          <div className="nav-sub__menu">
                            {dept.items.map((programme) => (
                              <Link key={programme.href} href={programme.href} prefetch={false} onClick={choose(item.label)} aria-current={programme.href === pathname ? "page" : undefined}>
                                {programme.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="nav-sub" key={dept.href}>
                          <Link className="nav-sub__link" href={dept.href} prefetch={false} onClick={choose(item.label)} aria-current={dept.href === pathname ? "page" : undefined}>
                            {dept.label}
                          </Link>
                        </div>
                      ),
                    )}
                  </div>
                ) : item.drop.some((d) => d.items?.length) ? (
                <div className="nav-drop has-submenus">
                  {item.drop.map((d) =>
                    d.items?.length ? (
                      <div className="nav-sub" key={d.href}>
                        <Link className="nav-sub__link" href={d.href} prefetch={false} onClick={choose(item.label)} aria-current={d.href === pathname ? "page" : undefined}>
                          {d.label}
                          <Chevron />
                        </Link>
                        <div className="nav-sub__menu">
                          {d.items.map((sub) => (
                            <Link key={sub.href} href={sub.href} prefetch={false} onClick={choose(item.label)} aria-current={sub.href === pathname ? "page" : undefined}>
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : d.external ? (
                      <div className="nav-sub" key={d.href}>
                        <a className="nav-sub__link" href={d.href} target="_blank" rel="noopener noreferrer" onClick={choose(item.label)}>
                          <span>{d.label}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    ) : (
                      <div className="nav-sub" key={d.href}>
                        <Link className="nav-sub__link" href={d.href} prefetch={false} onClick={choose(item.label)} aria-current={d.href === pathname ? "page" : undefined}>
                          {d.label}
                        </Link>
                      </div>
                    ),
                  )}
                </div>
                ) : (
                <div className="nav-drop">
                  {item.drop.map((d) =>
                    d.external ? (
                      <a key={d.href} href={d.href} target="_blank" rel="noopener" onClick={choose(item.label)}>
                        {d.label} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <Link key={d.href} href={d.href} prefetch={false} onClick={choose(item.label)} aria-current={d.href === pathname ? "page" : undefined}>
                        {d.label}
                      </Link>
                    ),
                  )}
                </div>
                )}
              </li>
            ) : (
              <li key={item.label} className="nav-item">
                {item.external ? (
                  <a className="nav-link" href={item.href} target="_blank" rel="noopener" onClick={close}>
                    <Roll text={item.label} />
                  </a>
                ) : item.href.startsWith("/") ? (
                  <Link className="nav-link" href={item.href} prefetch={false} onClick={close} aria-current={item.href === pathname ? "page" : undefined}>
                    <Roll text={item.label} />
                  </Link>
                ) : (
                  <a className="nav-link" href={item.href} onClick={close}>
                    <Roll text={item.label} />
                  </a>
                )}
              </li>
            ),
          )}
        </ul>
        <Link className="nav-cta" href="/contact" prefetch={false} onClick={close}>
          Contact
        </Link>
        <a className="nav-wa" href="https://wa.me/917550050281" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" onClick={close}>
          <img src="/assets/img/whatsapp.webp" alt="" width={40} height={38} />
        </a>
        <a className="nav-phone" href="tel:+919159499973" aria-label="Call +91 91594 99973">
          {/* Phones show just this icon; the number is shown wherever it fits. */}
          <svg className="nav-phone__icon" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="nav-phone__num">
            <Roll text="+91 91594 99973" />
          </span>
        </a>
        <button
          className="nav-toggle"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          data-nav-toggle=""
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </nav>
    </header>
  );
}
