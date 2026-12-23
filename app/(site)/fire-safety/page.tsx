import type { Metadata } from "next";
import { CoursePage } from "@/components/CoursePage";
import { SceneHero } from "@/components/SceneHero";
import { fireSafety } from "@/lib/courses/fire-safety";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = {
  ...pageMeta(fireSafety.meta.title, fireSafety.meta.description, "/fire-safety"),
  robots: { index: true, follow: true },
};

/** ASET Department of Industrial Safety: the shared course page plus the 3D "under control". */
export default function FireSafetyPage() {
  return (
    <CoursePage
      course={fireSafety}
      scene={<SceneHero scene="fire" />}
      afterHero={
        // Open space between the hero and the logos: the fire is brought under control here (SceneHero).
        <div className="lp-scene-space" data-scene="fire" aria-hidden="true" />
      }
    />
  );
}
