import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { NumberList } from "@/components/about/Cards";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { CopyButton } from "@/components/site-pages/CopyButton";
import { fee } from "@/lib/site-pages/admission";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(fee.meta.title, fee.meta.description, "/admission/fee-payment");

/**
 * Mode of Fee Payment: one card per campus (cash, bank transfer with copyable account details, UPI QR and ID) as
 * the client sent them on 28 Oct 2026, and the last dates.
 */
export default function FeePaymentPage() {
  return (
    <PageMain css="about" bodyClass="sp-page">
      <JsonLd
        data={breadcrumbJsonLd([
          ["Admission", "/admission"],
          ["Mode of Fee Payment", "/admission/fee-payment"],
        ])}
      />
      <AboutHero {...fee.hero} photo="sp-hero-fee" />

      {fee.campuses.map((c, ci) => (
        <section key={c.key} id={`fee-${c.key}`} className={`ab-section${ci % 2 ? " ab-section--tint" : ""}`} aria-labelledby={`fee-${c.key}-title`}>
          <div className="ab-wrap">
            <Head
              title={c.title}
              id={`fee-${c.key}-title`}
              eyebrow={ci === 0 ? "Chennai Campus" : "Coimbatore Campus"}
              intro={"intro" in c ? c.intro : undefined}
            />
            <div className="sp-pay">
              <div className="sp-pay__modes">
                <div className="sp-mode" data-reveal="up">
                  <p className="sp-mode__tag">Offline Mode of Payment</p>
                  <p className="sp-mode__text">{c.offline}</p>
                </div>
                <div className="sp-mode" data-reveal="up">
                  <p className="sp-mode__tag">Option 1: E-Transfer (NEFT/RTGS/IMPS)</p>
                  <div className="sp-accounts">
                    {c.accounts.map((a) => (
                      <dl key={a.bank} className="sp-account">
                        {a.fields.map((f) => (
                          <div key={f.label}>
                            <dt>{f.label}</dt>
                            <dd>
                              {f.copy ? (
                                <>
                                  <span className="sp-mono">{f.value}</span>
                                  <CopyButton value={f.value} label={`${f.label} ${f.value}`} />
                                </>
                              ) : (
                                f.value
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ))}
                  </div>
                </div>
              </div>
              <figure className="sp-mode sp-upi" data-reveal="up">
                <p className="sp-mode__tag">Option 2: UPI Payment Method</p>
                {c.key === "chennai" ? (
                  <div className="sp-upi__placard" role="img" aria-label={c.qr.alt}>
                    <img className="sp-upi__design" src="/assets/img/sp-qr-icici-clean.webp" alt="" width={600} height={800} loading="lazy" />
                    <span className="sp-upi__qr-crop">
                      <img className="sp-upi__original" src="/assets/img/sp-qr-icici-original.png" alt="" width={270} height={480} loading="lazy" />
                    </span>
                  </div>
                ) : (
                  <img src={c.qr.src} alt={c.qr.alt} width={c.qr.w} height={c.qr.h} loading="lazy" />
                )}
                <figcaption>
                  <strong>{fee.upi}</strong>
                  <span className="sp-upi__id">
                    UPI ID: <span className="sp-mono">{c.upiId}</span>
                    <CopyButton value={c.upiId} label={`UPI ID ${c.upiId}`} />
                  </span>
                  <span>{c.apps.join(" · ")}</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>
      ))}

      <section className="ab-section" id="last-dates" aria-labelledby="fee-dates-title">
        <div className="ab-wrap">
          <Head title={fee.lastDates.title} id="fee-dates-title" eyebrow="Deadlines" />
          <ul className="sp-dates" data-stagger="80" aria-label="Key dates">
            <li data-reveal="up">
              <span className="sp-dates__day">Admission Letter</span>
              <span className="sp-dates__what">First Semester</span>
            </li>
            <li data-reveal="up">
              <span className="sp-dates__day">July 15</span>
              <span className="sp-dates__what">Odd Semester</span>
            </li>
            <li data-reveal="up">
              <span className="sp-dates__day">December 1</span>
              <span className="sp-dates__what">Even Semester</span>
            </li>
          </ul>
          <NumberList items={fee.lastDates.items} />
        </div>
      </section>

      <CtaBand
        title="Questions about fees?"
        heading="Talk to the accounts section"
        text="For the tuition fee of your programme or a payment you have made, call or write to our admissions office."
        primary={{ label: "Apply Online", href: "/admission/apply" }}
        secondary={CALL}
      />
    </PageMain>
  );
}
