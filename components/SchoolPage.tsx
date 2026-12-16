import type { ReactNode } from "react";
import { CourseShell } from "./CourseShell";
import { LandingAdmission } from "./LandingAdmission";
import { LandingCareers } from "./LandingCareers";
import { LandingCourses } from "./LandingCourses";
import { LandingStats } from "./LandingStats";
import { LogoStrip } from "./LogoStrip";
import { SchoolSectionView } from "./SchoolSections";
import type { School } from "@/lib/courses/types";
import "@/app/styles/pages/school.css";

/**
 * A department page laid out from its own sections (School of Commerce, Hotel Management;
 * lib/courses/<page>.ts): the shared hero, logos and figures, then the sections in the wireframe's order
 * (with the shared programmes table and careers grid where they fall), the call to action with both
 * campuses, and the FAQ.
 */
export function SchoolPage({ school, scene, afterHero }: { school: School; scene?: ReactNode; afterHero?: ReactNode }) {
  return (
    <CourseShell course={school} scene={scene} afterHero={afterHero}>
      {school.logos && <LogoStrip logos={school.logos.items} label={school.logos.label} />}
      <LandingStats stats={school.stats} />
      {school.sections.map((s, i) =>
        s.kind === "programmes" ? (
          <LandingCourses key={i} programmes={school.programmes} />
        ) : s.kind === "careers" ? (
          <LandingCareers key={i} careers={school.careers} />
        ) : (
          <SchoolSectionView key={i} section={s} />
        ),
      )}
      <LandingAdmission admission={school.admission} />
    </CourseShell>
  );
}
