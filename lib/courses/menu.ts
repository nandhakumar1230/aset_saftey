import { aviation } from "./aviation";
import { commerce } from "./commerce";
import { DEPARTMENTS } from "./index";
import { fireSafety } from "./fire-safety";
import { hotelManagement } from "./hotel-management";
import { logistics } from "./logistics";
import { management } from "./management";
import type { Course, Programme, School } from "./types";

type DepartmentCourse = Course | School;

export type CourseMenuGroup = {
  label: string;
  href: string;
  courses: { label: string; href: string }[];
};

const courses: DepartmentCourse[] = [aviation, logistics, fireSafety, management, commerce, hotelManagement];

function programmeHref(course: DepartmentCourse, programme: Programme): string {
  if (!programme.href) return `${course.path}#programmes`;

  if (course.path === "/aviation" || course.path === "/logistics") {
    if (course.path === "/aviation" && programme.id === "bsc") return "/aviation/bsc-aviation";
    const slug = programme.href.split("/").pop()?.replace(/-chennai$/, "");
    if (slug) return `${course.path}/${slug}`;
  }

  return programme.href;
}

export const COURSE_MENU: CourseMenuGroup[] = courses.map((course, index) => ({
  label: DEPARTMENTS[index].label,
  href: DEPARTMENTS[index].href,
  courses: course.programmes.items.map((programme) => ({
    label: programme.name,
    href: programmeHref(course, programme),
  })),
}));
