import type { Metadata } from "next";
import { SceneHero } from "@/components/SceneHero";
import { SchoolPage } from "@/components/SchoolPage";
import { commerce } from "@/lib/courses/commerce";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = {
  ...pageMeta(commerce.meta.title, commerce.meta.description, "/commerce"),
  robots: { index: true, follow: true },
};

/** ASET School of Commerce: CA, CMA, CS and ACCA with B.Com, and CA or CMA with an MBA. */
export default function CommercePage() {
  return (
    <SchoolPage
      school={commerce}
      scene={<SceneHero scene="commerce" />}
      afterHero={<div className="lp-scene-space" data-scene="commerce" aria-hidden="true" />}
    />
  );
}
