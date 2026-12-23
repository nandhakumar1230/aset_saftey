import type { Metadata } from "next";
import { CoursePage } from "@/components/CoursePage";
import { LandingPilot } from "@/components/LandingPilot";
import { SceneHero } from "@/components/SceneHero";
import { aviation } from "@/lib/courses/aviation";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = {
  ...pageMeta(aviation.meta.title, aviation.meta.description, "/aviation"),
  robots: { index: true, follow: true },
};

/** ASET Department of Aviation: the shared course page plus the 3D take-off and Zero to Cockpit. */
export default function AviationPage() {
  return (
    <CoursePage
      course={aviation}
      scene={<SceneHero scene="flight" />}
      afterHero={
        // Open sky between the hero and the logos: the 3D airliner takes off here (SceneHero).
        <div className="lp-scene-space" data-scene="flight" aria-hidden="true" />
      }
      afterProgrammes={<LandingPilot />}
    />
  );
}
