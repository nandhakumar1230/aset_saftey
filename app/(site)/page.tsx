import type { Metadata } from "next";
import { Antonio, Geist, Poppins } from "next/font/google";
import { PageMain } from "@/components/PageMain";
import { JsonLd } from "@/components/about/JsonLd";
import { SiteAdmission } from "@/components/site-home/SiteAdmission";
import { SiteApply } from "@/components/site-home/SiteApply";
import { SiteBlurWords } from "@/components/site-home/SiteBlurWords";
import { SiteCampus } from "@/components/site-home/SiteCampus";
import { SiteFaq } from "@/components/site-home/SiteFaq";
import { SiteHero } from "@/components/site-home/SiteHero";
import { SiteJourney } from "@/components/site-home/SiteJourney";
import { SiteMous } from "@/components/site-home/SiteMous";
import { SiteSearch } from "@/components/site-home/SiteSearch";
import { SiteStoriesSection } from "@/components/site-home/SiteStoriesSection";
import { SiteVision } from "@/components/site-home/SiteVision";
import { SiteVoices } from "@/components/site-home/SiteVoices";
import { SiteWhy } from "@/components/site-home/SiteWhy";
import { pageMeta } from "@/lib/meta";
import { site, SITE_URL } from "@/lib/site";
import "@/app/styles/pages/site-home.css";

// Title and description of the live asetcollege.ac.in home page.
export const metadata: Metadata = {
  ...pageMeta(
    "Aviation College in Chennai | Aviation Courses in Chennai | Aviation Institute in Chennai",
    "Build your career with ASET College through aviation courses in chennai with specialised programmes in airport management, logistics, shipping and safety.",
    "/",
  ),
  robots: { index: true, follow: true },
};

// Faces this page uses beyond the site-wide ones (app/layout.tsx), self-hosted by next/font; site-home.css
// reads the variables. Antonio is loaded again here for its regular (400) weight.
const antonio = Antonio({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-sh-antonio", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-sh-poppins", display: "swap" });
const geist = Geist({ subsets: ["latin"], weight: ["500"], variable: "--font-sh-geist", display: "swap", preload: false });

/** ASET College main landing page: a replica of the live home page (course links lead to our department pages). */
export default function HomePage() {
  return (
    <PageMain css="site-home" bodyClass={`page-home ${antonio.variable} ${poppins.variable} ${geist.variable}`}>
      <SiteHero />
      <SiteMous />
      <SiteSearch />
      <SiteWhy />
      <SiteAdmission />
      <SiteApply />
      <SiteStoriesSection />
      <SiteVoices />
      <SiteVision />
      <SiteJourney />
      <SiteCampus />
      <SiteFaq />
      <SiteBlurWords />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollegeOrUniversity", name: site.name, url: SITE_URL, description: site.description, telephone: site.phoneHref, email: site.email, logo: `${SITE_URL}/assets/img/brand-logo.webp`, sameAs: Object.values(site.social) }} />
    </PageMain>
  );
}
