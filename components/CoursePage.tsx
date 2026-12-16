import type { ReactNode } from "react";
import { CourseShell } from "./CourseShell";
import { HomeStoriesSection } from "./HomeStoriesSection";
import { LandingAdmission } from "./LandingAdmission";
import { LandingBeyond } from "./LandingBeyond";
import { LandingCareers } from "./LandingCareers";
import { LandingCourses } from "./LandingCourses";
import { LandingPartners } from "./LandingPartners";
import { LandingStats } from "./LandingStats";
import { LandingVideos } from "./LandingVideos";
import { LandingWhy } from "./LandingWhy";
import { LogoStrip } from "./LogoStrip";
import type { Course } from "@/lib/courses/types";

/**
 * One department course page, rendered entirely from its data (lib/courses/<course>.ts). Optional slots:
 * `scene` sits behind the hero (the department's 3D) with `afterHero` its open space, and `afterProgrammes`
 * follows the programmes table (aviation: the Zero to Cockpit section).
 */
export function CoursePage({ course, scene, afterHero, afterProgrammes }: { course: Course; scene?: ReactNode; afterHero?: ReactNode; afterProgrammes?: ReactNode }) {
  return (
    <CourseShell course={course} scene={scene} afterHero={afterHero}>
      <LogoStrip logos={course.logos.items} label={course.logos.label} />
      <LandingStats stats={course.stats} />
      <LandingWhy why={course.why} />
      <LandingCourses programmes={course.programmes} />
      {afterProgrammes}
      <LandingBeyond beyond={course.beyond} />
      <LandingCareers careers={course.careers} />
      {course.stories.length > 0 && <HomeStoriesSection stories={course.stories} className={course.path === "/fire-safety" ? "hs--safety" : ["/aviation", "/logistics"].includes(course.path) ? "hs--left-portraits" : ""} />}
      {course.videos && course.videos.length > 0 && <LandingVideos videos={course.videos} />}
      <LandingPartners partners={course.partners} />
      <LandingAdmission admission={course.admission} />
    </CourseShell>
  );
}
