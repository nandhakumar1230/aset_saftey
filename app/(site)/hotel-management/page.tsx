import type { Metadata } from "next";
import { SceneHero } from "@/components/SceneHero";
import { SchoolPage } from "@/components/SchoolPage";
import { hotelManagement } from "@/lib/courses/hotel-management";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = {
  ...pageMeta(hotelManagement.meta.title, hotelManagement.meta.description, "/hotel-management"),
  robots: { index: true, follow: true },
};

/** ASET Department of Hotel Management & Culinary Arts. */
export default function HotelManagementPage() {
  return (
    <SchoolPage
      school={hotelManagement}
      scene={<SceneHero scene="hospitality" />}
      afterHero={<div className="lp-scene-space" data-scene="hospitality" aria-hidden="true" />}
    />
  );
}
