import type { ReactNode } from "react";
import { HomeBlurWords } from "./HomeBlurWords";
import { HomeFaq } from "./HomeFaq";
import { LandingHero } from "./LandingHero";
import { PageMain } from "./PageMain";
import type { Course } from "@/lib/courses/types";
import { site } from "@/lib/site";
import "@/app/styles/pages/home.css";
import "@/app/styles/pages/landing.css";

/**
 * The frame every department page shares: the hero (over its 3D `scene`, with `afterHero` for the scene's
 * open space), the page's own sections (`children`), the FAQ, and the FAQ and programme structured data.
 */
export function CourseShell({
  course,
  scene,
  afterHero,
  children,
}: {
  course: Pick<Course, "hero" | "programmes" | "faqs">;
  scene?: ReactNode;
  afterHero?: ReactNode;
  children: ReactNode;
}) {
  const provider = { "@type": "CollegeOrUniversity", name: site.name, sameAs: "https://www.asetsafety.ac.in/" };
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: course.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: course.programmes.items.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Course",
          name: p.full,
          description: [p.what, `${p.duration}. Eligibility: ${p.eligibility.join(" ")}`].filter(Boolean).join(" "),
          ...(p.href ? { url: p.href } : {}),
          provider,
        },
      })),
    },
  ];
  return (
    <PageMain css="home" bodyClass="page-home">
      {scene}
      <LandingHero course={course} />
      {afterHero}
      {children}
      <HomeFaq items={course.faqs} />
      <HomeBlurWords />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </PageMain>
  );
}
