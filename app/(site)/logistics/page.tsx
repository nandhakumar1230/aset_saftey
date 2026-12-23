import type { Metadata } from "next";
import { CoursePage } from "@/components/CoursePage";
import { SceneHero } from "@/components/SceneHero";
import { logistics } from "@/lib/courses/logistics";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = {
  ...pageMeta(logistics.meta.title, logistics.meta.description, "/logistics"),
  robots: { index: true, follow: true },
};

/** ASET Department of Logistics & Shipping: the shared course page plus the 3D "port to doorstep". */
export default function LogisticsPage() {
  return (
    <CoursePage
      course={logistics}
      scene={<SceneHero scene="port" />}
      afterHero={
        // Open space between the hero and the logos: the container's journey plays here (SceneHero).
        <div className="lp-scene-space" data-scene="port" aria-hidden="true" />
      }
    />
  );
}
