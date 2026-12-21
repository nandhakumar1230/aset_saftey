import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { RelatedRail } from "@/components/placement/RelatedRail";
import { WHATSAPP } from "@/lib/about/shared";
import { pageMeta } from "@/lib/meta";
import { breadcrumbJsonLd } from "@/lib/placement/pages";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/placement.css";

export const metadata: Metadata = pageMeta(
  "Placement Drive | ASET College",
  "Upcoming campus placement drives at ASET College — coming soon for you.",
  "/placement/drive",
);

/** Placement / Placement Drive (coming soon). */
export default function PlacementDrivePage() {
  return (
    <PageMain css="about">
      <JsonLd data={breadcrumbJsonLd("Placement Drive", "/placement/drive")} />
      <AboutHero
        eyebrow={["Placement", "Placement Drive"]}
        title={["Placement", "Drive"]}
        lede="Upcoming campus recruitment drives and employer schedules — coming soon for you."
        primary={{ label: "Register for Placement", href: "/placement/registration" }}
        secondary={{ label: "Our Placement Cell", href: "/about/placement" }}
        photo="pl-hero-training"
      />

      <section className="ab-section" aria-labelledby="drive-soon-title">
        <div className="ab-wrap">
          <Head
            title="Coming Soon For You"
            id="drive-soon-title"
            eyebrow="Stay Tuned"
            intro="We are preparing our upcoming campus placement drive schedule, participating recruiters and registration details. Check back soon or register with our Placement Cell to stay notified."
          />
        </div>
      </section>

      <RelatedRail current="/placement/drive" exclude={["/about/placement"]} />

      <CtaBand
        title="Placement Cell"
        heading="Want to register for upcoming drives?"
        text="Submit your details with our Placement Cell or reach out to our team for guidance."
        primary={{ label: "Student Registration", href: "/placement/registration" }}
        secondary={{ label: "WhatsApp", href: WHATSAPP, external: true }}
      />
    </PageMain>
  );
}
