import Link from "next/link";

const TABS = [
  { label: "Pilot Training", href: "/pilot-training-chennai" },
  { label: "Coimbatore Campus", href: "/coimbatore" },
  { label: "Admissions Open 2027", href: "/#counselling" },
] as const;

/**
 * Fixed right-edge vertical quick-action tabs shown across all public site pages.
 */
export function SideTabs() {
  return (
    <aside className="side-tabs" aria-label="Quick links">
      {TABS.map((tab) => (
        <Link key={tab.label} href={tab.href} prefetch={false} className="side-tabs__item">
          <span>{tab.label}</span>
        </Link>
      ))}
    </aside>
  );
}
