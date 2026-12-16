import type { Metadata } from "next";
import Link from "next/link";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { RelatedRail } from "@/components/placement/RelatedRail";
import { TestimonialWall, type WallCard } from "@/components/placement/TestimonialWall";
import { VideoRow } from "@/components/placement/VideoRow";
import { WHATSAPP } from "@/lib/about/shared";
import { pageMeta } from "@/lib/meta";
import { breadcrumbJsonLd } from "@/lib/placement/pages";
import { ALUMNI } from "@/lib/placement/testimonials";
import { STORIES, VIDEOS, type Department } from "@/lib/testimonials";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/placement.css";

export const metadata: Metadata = pageMeta(
  "Alumni Testimonials | ASET College Placement",
  "What ASET alumni placed with IndiGo, Air India SATS, DHL, Royal Enfield, Hyundai Glovis, JK Tyres and more say about the college: written and video testimonials.", "/placement/testimonials");

const norm = (n: string) => n.toLowerCase().replace(/[^a-z]/g, "");

/** The asetsafety.ac.in cards first, then the shared stories that aren't among them (the wireframe's alumni). */
function cards(): WallCard[] {
  const known = new Set(ALUMNI.map((a) => norm(a.name)));
  const extra: WallCard[] = [];
  (Object.keys(STORIES) as Department[]).forEach((dept) =>
    STORIES[dept].forEach((s) => {
      const key = norm(s.name);
      if (known.has(key)) return;
      known.add(key);
      const [company, rest] = s.org.split(" · ");
      extra.push({
        name: s.name.replace(/\b([A-Z])([A-Z]+)/g, (_, a: string, b: string) => a + b.toLowerCase()),
        quote: s.quote.replace(/^“|”$/g, ""),
        photo: s.photo,
        company,
        course: rest,
        dept,
      });
    }),
  );
  return [...ALUMNI.map((a) => ({ ...a })), ...extra];
}

/** Placement / Testimonials (asetsafety.ac.in/testimonial/), plus the shared written and video stories. */
export default function TestimonialsPage() {
  const all = cards();
  return (
    <PageMain css="about">
      <AboutHero
        eyebrow={["Placement", "Testimonial"]}
        title={["Testimonial"]}
        lede="Our alumni work with airlines, logistics companies and industrial employers across India and abroad. Here, in their own words, is what they say about ASET."
        primary={{ label: "Read the Stories", href: "#stories" }}
        secondary={{ label: "Watch the Videos", href: "#videos" }}
        photo="pl-hero-testimonials"
      />

      <section className="ab-section" id="stories" aria-labelledby="ts-title">
        <div className="ab-wrap">
          <Head title="Alumni Testimonials" id="ts-title" eyebrow="In their own words" />
          <TestimonialWall cards={all} />
        </div>
      </section>

      <section className="ab-section ab-section--tint pl-flow" id="videos" aria-labelledby="tv-title">
        <div className="ab-wrap">
          <Head title="Video Testimonials" id="tv-title" eyebrow="Watch" />
        </div>
        {(Object.keys(VIDEOS) as Department[]).map((d) => (
          <div key={d} className="pl-vgroup">
            <h3 className="pl-vgroup__title">{{ aviation: "Aviation", logistics: "Logistics & Shipping", safety: "Fire & Industrial Safety" }[d]}</h3>
            <VideoRow videos={VIDEOS[d]} label={`${{ aviation: "Aviation", logistics: "Logistics & Shipping", safety: "Fire & Industrial Safety" }[d]} video testimonials`} />
          </div>
        ))}
        <p className="ab-center">
          <Link className="ab-arrow" href="/about/placement#stories">
            Alumni stories by department <span aria-hidden="true">→</span>
          </Link>
        </p>
      </section>

      <RelatedRail current="/placement/testimonials" />
      <CtaBand
        title="Testimonial"
        heading="Write your own success story."
        text="Talk to our admissions counsellors about aviation, logistics, fire and safety, commerce and MBA programmes in Chennai and Coimbatore."
        primary={{ label: "WhatsApp us", href: WHATSAPP, external: true }}
        secondary={{ label: "Call +91 91594 99973", href: "tel:+919159499973" }}
      />
      <JsonLd data={breadcrumbJsonLd("Testimonials", "/placement/testimonials")} />
    </PageMain>
  );
}
