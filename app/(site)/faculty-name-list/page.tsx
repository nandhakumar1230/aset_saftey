import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import * as f from "@/lib/site-pages/faculty";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(f.meta.title, f.meta.description, "/faculty-name-list");

function StaffTable({ caption, members }: { caption: string; members: f.StaffMember[] }) {
  return (
    <div className="ab-staff sp-staff sp-faculty">
      <table>
        <caption className="fm-sr">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">S.No</th>
            <th scope="col">Name of the Staff</th>
            <th scope="col">Qualification</th>
            <th scope="col">Designation</th>
            <th scope="col">Experience</th>
          </tr>
        </thead>
        <tbody>
          {members.map((m, i) => (
            <tr key={`${m.name}-${i}`}>
              <td>{i + 1}</td>
              <th scope="row" className="ab-staff__name">
                {m.name}
              </th>
              <td>{m.qualification}</td>
              <td>{m.designation}</td>
              <td>{m.experience}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Faculty & Staff List: Teaching and Non-Teaching staff at ASET College. */
export default function FacultyPage() {
  return (
    <PageMain css="about" bodyClass="sp-page sp-compact">
      <JsonLd data={breadcrumbJsonLd([["Faculty & Staff List", "/faculty-name-list"]])} />
      <AboutHero {...f.hero} photo="about-hero-overview" />

      <section className="ab-section" id="teaching-staff" aria-labelledby="teaching-title">
        <div className="ab-wrap">
          <Head title="Teaching Staff" id="teaching-title" eyebrow="Faculty" />
          <StaffTable caption="Teaching staff of ASET College: name, qualification, designation and experience" members={f.teachingStaff} />
        </div>
      </section>

      <section className="ab-section ab-section--tint" id="non-teaching-staff" aria-labelledby="non-teaching-title">
        <div className="ab-wrap">
          <Head title="Non-Teaching Staff" id="non-teaching-title" eyebrow="Administration" />
          <StaffTable caption="Non-teaching administration staff of ASET College: name, qualification, designation and experience" members={f.nonTeachingStaff} />
        </div>
      </section>

      <CtaBand
        title="Learn from them"
        heading="Talk to our admissions team"
        text="Ask about our programmes, campuses and faculty in Chennai and Coimbatore."
        primary={{ label: "Contact ASET", href: "/contact" }}
        secondary={CALL}
      />
    </PageMain>
  );
}
