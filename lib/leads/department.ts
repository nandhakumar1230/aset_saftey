import { aviation } from "@/lib/courses/aviation";
import { commerce } from "@/lib/courses/commerce";
import { fireSafety } from "@/lib/courses/fire-safety";
import { hotelManagement } from "@/lib/courses/hotel-management";
import { logistics } from "@/lib/courses/logistics";
import { management } from "@/lib/courses/management";

/**
 * The course department an enquiry belongs to, from the course or programme the visitor chose (or typed). The
 * dashboard's course-wise enquiries (METRICS.md 9 and 10) count leads by this. Page paths are mapped to
 * departments separately, by the tracker.
 */
export const DEPARTMENTS = [
  { key: "aviation", label: "Aviation" },
  { key: "logistics", label: "Logistics & Shipping" },
  { key: "fire-safety", label: "Fire & Industrial Safety" },
  { key: "management", label: "Management Studies" },
  { key: "commerce", label: "School of Commerce" },
  { key: "hotel-management", label: "Hotel Management" },
] as const;
export type Department = (typeof DEPARTMENTS)[number]["key"];

export const departmentLabel = (key: string | null | undefined) => DEPARTMENTS.find((d) => d.key === key)?.label ?? key ?? "";

const norm = (s: string) => s.toLowerCase().replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();

// The programmes on each department's own page, by their full names (the landing pages' counselling form sends these).
const EXACT = new Map<string, Department>(
  (
    [
      [aviation, "aviation"],
      [logistics, "logistics"],
      [fireSafety, "fire-safety"],
      [management, "management"],
      [commerce, "commerce"],
      [hotelManagement, "hotel-management"],
    ] as const
  ).flatMap(([c, key]) => c.programmes.items.flatMap((p) => [p.full, p.name].map((n) => [norm(n), key] as [string, Department]))),
);

// Anything else (the application form's course list, typed course names): by keyword, most specific first, so
// "MBA Logistics & Shipping" is logistics and "BBA - Airline & Airport Management" is aviation, not management.
const RULES: [RegExp, Department][] = [
  [/\b(fire|safety|hygiene|nebosh|iosh|habc|aosh|lead auditor)\b/, "fire-safety"],
  [/\b(logistics|shipping|supply chain)\b/, "logistics"],
  [/\b(catering|hotel|hospitality)\b/, "hotel-management"],
  [/\b(aviation|airline|airport|pilot|cockpit|dgca|cpl)\b/, "aviation"],
  [/\b(b\.? ?com|bcom|ca|cma|cs|acca|commerce|chartered|company secretary)\b/, "commerce"],
  [/\b(mba|bba|management|business|analytics)\b/, "management"],
];

/** The department for a course or programme name, or null when it can't be told. */
export function departmentFor(course: string | null | undefined): Department | null {
  if (!course) return null;
  const n = norm(course);
  const exact = EXACT.get(n);
  if (exact) return exact;
  return RULES.find(([re]) => re.test(n))?.[1] ?? null;
}
