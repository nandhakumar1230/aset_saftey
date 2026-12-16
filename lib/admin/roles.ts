/** Staff roles and what each can open in the admin (also enforced by row-level security in the database). */
export type Role = "admin" | "editor" | "counsellor";

export const ROLES: { value: Role; label: string; description: string }[] = [
  { value: "admin", label: "Admin", description: "Everything, including the team, ad spend and deleting enquiries." },
  { value: "editor", label: "Editor", description: "Blog posts and the media library." },
  { value: "counsellor", label: "Counsellor", description: "Enquiries: statuses, notes and follow-up." },
];

export const roleLabel = (r: Role) => ROLES.find((x) => x.value === r)?.label ?? r;

/** Admin sections, in sidebar order. `href` is the address on the admin subdomain. */
export const SECTIONS = [
  { key: "dashboard", href: "/", label: "Dashboard", roles: ["admin", "editor", "counsellor"] },
  { key: "analytics", href: "/analytics", label: "Analytics", roles: ["admin"] },
  { key: "leads", href: "/leads", label: "Enquiries", roles: ["admin", "counsellor"] },
  { key: "blog", href: "/blog", label: "Blog", roles: ["admin", "editor"] },
  { key: "media", href: "/media", label: "Media library", roles: ["admin", "editor"] },
  { key: "ad-spend", href: "/ad-spend", label: "Ad spend", roles: ["admin"] },
  { key: "team", href: "/team", label: "Team", roles: ["admin"] },
  { key: "account", href: "/account", label: "My account", roles: ["admin", "editor", "counsellor"] },
] as const satisfies { key: string; href: string; label: string; roles: Role[] }[];

export type SectionKey = (typeof SECTIONS)[number]["key"];

export const canOpen = (role: Role, key: SectionKey) => (SECTIONS.find((s) => s.key === key)?.roles as readonly Role[]).includes(role);
