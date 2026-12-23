import type { Metadata } from "next";
import { CoursePage } from "@/components/CoursePage";
import { SceneHero } from "@/components/SceneHero";
import { management } from "@/lib/courses/management";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = {
  ...pageMeta(management.meta.title, management.meta.description, "/management"),
  robots: { index: true, follow: true },
};

/** ASET Department of Management Studies: the shared course page plus the 3D "from data to decisions". */
export default function ManagementPage() {
  return (
    <CoursePage
      course={management}
      scene={<SceneHero scene="data" />}
      afterHero={
        // Open space between the hero and the logos: the data becomes a skyline here (SceneHero).
        <div className="lp-scene-space" data-scene="data" aria-hidden="true" />
      }
    />
  );
}
