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

/** Faculty Name List: kept at the live site's address, so existing links to it still work. */
export default function FacultyPage() {
  return (
    <PageMain css="about" bodyClass="sp-page sp-compact">
      <JsonLd data={breadcrumbJsonLd([["Faculty Name List", "/faculty-name-list"]])} />
      <AboutHero {...f.hero} photo="about-hero-overview" />

      <section className="ab-section" id="faculty" aria-labelledby="faculty-title">
        <div className="ab-wrap">
          <Head title="Our Teaching Staff" id="faculty-title" eyebrow="Faculty" />
          <div className="ab-staff sp-staff sp-faculty">
            <table>
              <caption className="fm-sr">Faculty of ASET College: name and designation</caption>
              <thead>
                <tr>
                  <th scope="col">S No</th>
                  <th scope="col">Full name of the faculty</th>
                  <th scope="col">Designation</th>
                </tr>
              </thead>
              <tbody>
                {f.faculty.map((m, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <th scope="row" className="ab-staff__name">
                      {m.name}
                    </th>
                    <td>{m.designation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
